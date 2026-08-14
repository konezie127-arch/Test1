const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');
const env = require('../config/env');
const brand = require('../config/brand');

/**
 * Collection "certificates", doc ID = code du certificat (ex: "SYMPACT-7K9F2QZC").
 * Choix : le code sert directement d'ID Firestore -> lookup direct et rapide
 * pour la page de vérification publique (scannée via le QR code).
 */
function certificatesCollection() {
  return db.collection('certificates');
}

function generateCertificateCode() {
  const random = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `SYMPACT-${random}`;
}

/**
 * Appelé par enrollment.controller.js quand un formateur valide qu'un
 * candidat a terminé sa formation.
 */
async function createCertificateForEnrollment({ enrollmentId, training, trainingId, buyerId, formateurId }) {
  const [buyerSnap, formateurSnap] = await Promise.all([
    db.collection('users').doc(buyerId).get(),
    db.collection('users').doc(formateurId).get(),
  ]);

  const code = generateCertificateCode();
  const now = new Date();

  const data = {
    code,
    enrollmentId,
    trainingId,
    trainingTitre: training.titre,
    buyerId,
    buyerName: buyerSnap.exists ? buyerSnap.data().fullName : 'Candidat',
    formateurId,
    formateurName: formateurSnap.exists ? formateurSnap.data().fullName : 'Formateur',
    dateEmission: now,
    createdAt: now,
  };

  await certificatesCollection().doc(code).set(data);
  return data;
}

async function getCertificateByCode(code) {
  const snap = await certificatesCollection().doc(code).get();
  if (!snap.exists) return null;
  return snap.data();
}

/**
 * Vérification publique (décision validée : pas d'authentification requise,
 * c'est ce que scanne un tiers via le QR code du certificat).
 */
async function verifyCertificate(req, res, next) {
  try {
    const cert = await getCertificateByCode(req.params.code);
    if (!cert) return error(res, { statusCode: 404, message: 'Certificat introuvable ou invalide.' });

    return success(res, { message: 'Certificat authentique.', data: cert });
  } catch (err) {
    return next(err);
  }
}

async function listMyCertificates(req, res, next) {
  try {
    const snap = await certificatesCollection().where('buyerId', '==', req.user.uid).get();
    return success(res, { data: snap.docs.map((d) => d.data()) });
  } catch (err) {
    return next(err);
  }
}

/**
 * Génère le PDF du certificat à la volée (pas de stockage binaire) avec
 * l'identité visuelle SYMPACT et un QR code pointant vers l'endpoint de
 * vérification publique.
 */
async function downloadCertificatePdf(req, res, next) {
  try {
    const cert = await getCertificateByCode(req.params.code);
    if (!cert) return error(res, { statusCode: 404, message: 'Certificat introuvable.' });

    const verifyUrl = `${env.baseUrl}/api/certificates/verify/${cert.code}`;
    const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
      margin: 1,
      color: { dark: brand.colors.navy, light: '#FFFFFF' },
    });
    const qrImage = Buffer.from(qrDataUrl.split(',')[1], 'base64');

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="certificat-${cert.code}.pdf"`);

    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0 });
    doc.pipe(res);

    const { width, height } = doc.page;

    // Fond et bandeaux de marque
    doc.rect(0, 0, width, height).fill(brand.colors.white);
    doc.rect(0, 0, width, 18).fill(brand.colors.navy);
    doc.rect(0, height - 18, width, 18).fill(brand.colors.orange);

    // En-tête SYMPACT (logo texte "SP" en attendant un vrai logo vectoriel)
    doc
      .save()
      .roundedRect(50, 40, 46, 46, 8)
      .fill(brand.colors.navy);
    doc.fillColor(brand.colors.white).font('Helvetica-Bold').fontSize(20).text('SP', 50, 54, { width: 46, align: 'center' });
    doc.restore();

    doc.fillColor(brand.colors.navy).font('Helvetica-Bold').fontSize(22).text(brand.name, 110, 44);
    doc.fillColor(brand.colors.orange).font('Helvetica').fontSize(10).text(brand.tagline, 110, 70);

    // Titre
    doc.fillColor(brand.colors.navy).font('Helvetica-Bold').fontSize(28).text('CERTIFICAT DE FORMATION', 0, 150, {
      align: 'center',
    });

    doc.fillColor(brand.colors.grayText).font('Helvetica').fontSize(14).text('Ce certificat est décerné à', 0, 200, {
      align: 'center',
    });

    doc.fillColor(brand.colors.orange).font('Helvetica-Bold').fontSize(24).text(cert.buyerName, 0, 225, {
      align: 'center',
    });

    doc
      .fillColor(brand.colors.grayText)
      .font('Helvetica')
      .fontSize(14)
      .text('pour avoir suivi et complété avec succès la formation', 0, 265, { align: 'center' });

    doc.fillColor(brand.colors.navy).font('Helvetica-Bold').fontSize(18).text(cert.trainingTitre, 0, 290, {
      align: 'center',
    });

    const dateEmissionJs = cert.dateEmission.toDate ? cert.dateEmission.toDate() : new Date(cert.dateEmission);
    const dateStr = dateEmissionJs.toLocaleDateString('fr-FR');
    doc
      .fillColor(brand.colors.grayText)
      .font('Helvetica')
      .fontSize(11)
      .text(`Délivré le ${dateStr} — Formateur : ${cert.formateurName}`, 0, 330, { align: 'center' });

    // QR code + code de vérification (coin bas droit)
    doc.image(qrImage, width - 150, height - 155, { width: 90 });
    doc
      .fillColor(brand.colors.grayLight)
      .fontSize(7)
      .text(`Code : ${cert.code}`, width - 160, height - 58, { width: 110, align: 'center' });
    doc
      .fillColor(brand.colors.grayLight)
      .fontSize(7)
      .text('Scannez pour vérifier', width - 160, height - 40, { width: 110, align: 'center' });

    doc.end();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createCertificateForEnrollment,
  verifyCertificate,
  listMyCertificates,
  downloadCertificatePdf,
  certificatesCollection,
};
