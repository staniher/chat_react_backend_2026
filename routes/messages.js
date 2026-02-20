// Importation d'Express
const express = require('express');
// Importation du pool de connexion à la base de données
const pool = require('../db');

// Création d'un routeur
const router = express.Router();

// Route pour récupérer l'historique des messages entre deux utilisateurs
router.get('/:userId/:contactId', async (req, res) => {
  const { userId, contactId } = req.params;
  try {
    // Récupération des messages envoyés ou reçus entre les deux utilisateurs, triés par date
    const messages = await pool.query(
      `SELECT * FROM messages 
       WHERE (sender_id = $1 AND receiver_id = $2) 
       OR (sender_id = $2 AND receiver_id = $1) 
       ORDER BY created_at ASC`,
      [userId, contactId]
    );
    // Réponse avec la liste des messages
    res.json(messages.rows);
  } catch (err) {
    // Gestion des erreurs
    res.status(500).json({ error: err.message });
  }
});

// Route pour récupérer la liste de tous les utilisateurs (pour le chat)
router.get('/users', async (req, res) => {
  try {
    // Sélection de tous les utilisateurs sauf celui qui fait la requête (optionnel, ici on prend tout)
    const users = await pool.query('SELECT id, username FROM users');
    res.json(users.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Exportation du routeur
module.exports = router;
