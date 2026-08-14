const { db } = require('../config/firebase');
const { success, error } = require('../utils/response.util');
const { sendNotification } = require('../utils/notification.util');

/**
 * Collection "conversations", doc ID = ID de la candidature associée
 * (1 conversation par candidature, décision validée avec l'utilisateur).
 * Sous-collection "messages" pour les messages échangés.
 */
function conversationRef(id) {
  return db.collection('conversations').doc(id);
}

function assertParticipant(req, conv) {
  if (conv.candidateId !== req.user.uid && conv.recruiterId !== req.user.uid) {
    const e = new Error('Accès refusé à cette conversation.');
    e.statusCode = 403;
    throw e;
  }
}

async function listMyConversations(req, res, next) {
  try {
    const [asCandidate, asRecruiter] = await Promise.all([
      db.collection('conversations').where('candidateId', '==', req.user.uid).get(),
      db.collection('conversations').where('recruiterId', '==', req.user.uid).get(),
    ]);

    const merged = {};
    [...asCandidate.docs, ...asRecruiter.docs].forEach((d) => {
      merged[d.id] = { id: d.id, ...d.data() };
    });

    const conversations = Object.values(merged).sort((a, b) => {
      const aDate = a.lastMessageAt || a.createdAt;
      const bDate = b.lastMessageAt || b.createdAt;
      return new Date(bDate) - new Date(aDate);
    });

    return success(res, { data: conversations });
  } catch (err) {
    return next(err);
  }
}

async function getConversation(req, res, next) {
  try {
    const snap = await conversationRef(req.params.id).get();
    if (!snap.exists) return error(res, { statusCode: 404, message: 'Conversation introuvable.' });

    const conv = { id: snap.id, ...snap.data() };
    assertParticipant(req, conv);

    return success(res, { data: conv });
  } catch (err) {
    return next(err);
  }
}

async function sendMessage(req, res, next) {
  try {
    const convSnap = await conversationRef(req.params.id).get();
    if (!convSnap.exists) return error(res, { statusCode: 404, message: 'Conversation introuvable.' });

    const conv = convSnap.data();
    assertParticipant(req, { id: convSnap.id, ...conv });

    const { content } = req.body;
    const senderRole = conv.candidateId === req.user.uid ? 'candidat' : 'entreprise';
    const now = new Date();

    const messageData = { senderId: req.user.uid, senderRole, content, createdAt: now };
    const msgRef = await conversationRef(req.params.id).collection('messages').add(messageData);

    const updates = { lastMessageAt: now, lastMessagePreview: content.slice(0, 140) };
    updates[senderRole === 'candidat' ? 'candidateLastReadAt' : 'recruiterLastReadAt'] = now;

    await conversationRef(req.params.id).update(updates);

    // Notifie le destinataire (Phase 7 - simulation)
    const recipientId = senderRole === 'candidat' ? conv.recruiterId : conv.candidateId;
    await sendNotification({
      userId: recipientId,
      title: 'Nouveau message',
      body: content.slice(0, 140),
      type: 'nouveau_message',
      data: { conversationId: req.params.id },
    });

    return success(res, { statusCode: 201, message: 'Message envoyé.', data: { id: msgRef.id, ...messageData } });
  } catch (err) {
    return next(err);
  }
}

async function listMessages(req, res, next) {
  try {
    const convSnap = await conversationRef(req.params.id).get();
    if (!convSnap.exists) return error(res, { statusCode: 404, message: 'Conversation introuvable.' });

    const conv = convSnap.data();
    assertParticipant(req, { id: convSnap.id, ...conv });

    const snap = await conversationRef(req.params.id).collection('messages').orderBy('createdAt', 'asc').get();
    return success(res, { data: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
  } catch (err) {
    return next(err);
  }
}

async function markAsRead(req, res, next) {
  try {
    const convSnap = await conversationRef(req.params.id).get();
    if (!convSnap.exists) return error(res, { statusCode: 404, message: 'Conversation introuvable.' });

    const conv = convSnap.data();
    assertParticipant(req, { id: convSnap.id, ...conv });

    const isCandidate = conv.candidateId === req.user.uid;
    const field = isCandidate ? 'candidateLastReadAt' : 'recruiterLastReadAt';
    await conversationRef(req.params.id).update({ [field]: new Date() });

    return success(res, { message: 'Conversation marquée comme lue.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listMyConversations, getConversation, sendMessage, listMessages, markAsRead };
