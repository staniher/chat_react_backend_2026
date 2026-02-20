// Importation du pool de connexion pour sauvegarder les messages
const pool = require('./db');

// Objet pour suivre les utilisateurs en ligne (clé: userId, valeur: socketId)
let onlineUsers = {};

// Fonction principale pour configurer la logique Socket.IO
const socketLogic = (io) => {
  // Événement déclenché lors de la connexion d'un nouveau client
  io.on('connection', (socket) => {
    console.log('Nouvel utilisateur connecté:', socket.id);

    // Événement pour enregistrer un utilisateur avec son ID réel
    socket.on('registerUser', async (userId) => {
      // Stockage de la correspondance entre l'ID utilisateur et l'ID socket
      onlineUsers[userId] = socket.id;
      // Émission de la liste des IDs utilisateurs en ligne à tous les clients
      io.emit('onlineUsers', Object.keys(onlineUsers));
      console.log(`Utilisateur ${userId} enregistré avec le socket ${socket.id}`);

      // RÉCUPÉRATION DES MESSAGES NON LIVRÉS
      try {
        const pendingMessages = await pool.query(
          'SELECT * FROM messages WHERE receiver_id = $1 AND delivered = FALSE ORDER BY created_at ASC',
          [userId]
        );
        
        if (pendingMessages.rows.length > 0) {
          // Envoi de chaque message non livré
          pendingMessages.rows.forEach(msg => {
            socket.emit('receiveMessage', msg);
          });
          // Mise à jour du statut de livraison
          await pool.query(
            'UPDATE messages SET delivered = TRUE WHERE receiver_id = $1 AND delivered = FALSE',
            [userId]
          );
        }
      } catch (err) {
        console.error('Erreur lors de la récupération des messages en attente:', err);
      }
    });

    // Événement pour l'envoi d'un message privé
    socket.on('sendMessage', async (data) => {
      const { sender_id, receiver_id, text } = data;
      try {
        // Détermination de l'état de livraison (si le destinataire est en ligne)
        const isDelivered = onlineUsers[receiver_id] ? true : false;
        
        // Sauvegarde du message dans la base de données PostgreSQL
        const result = await pool.query(
          'INSERT INTO messages (sender_id, receiver_id, text, delivered) VALUES ($1, $2, $3, $4) RETURNING *',
          [sender_id, receiver_id, text, isDelivered]
        );
        const savedMessage = result.rows[0];

        // Si le destinataire est en ligne, on lui envoie le message immédiatement
        if (onlineUsers[receiver_id]) {
          io.to(onlineUsers[receiver_id]).emit('receiveMessage', savedMessage);
        }
        
        // On confirme aussi l'envoi à l'expéditeur
        socket.emit('messageSent', savedMessage);
      } catch (err) {
        console.error('Erreur lors de l\'envoi du message:', err);
      }
    });

    // Événement déclenché lors de la déconnexion d'un client
    socket.on('disconnect', () => {
      // Recherche de l'ID utilisateur associé à ce socket pour le supprimer
      for (let userId in onlineUsers) {
        if (onlineUsers[userId] === socket.id) {
          delete onlineUsers[userId];
          // Mise à jour de la liste des utilisateurs en ligne pour tous les autres clients
          io.emit('onlineUsers', Object.keys(onlineUsers));
          console.log(`Utilisateur ${userId} déconnecté`);
          break;
        }
      }
    });
  });
};

// Exportation de la fonction socketLogic
module.exports = socketLogic;
