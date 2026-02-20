// Importation d'Express pour créer des routes
const express = require('express');
// Importation de bcrypt pour le hachage des mots de passe
const bcrypt = require('bcrypt');
// Importation de jsonwebtoken pour générer des tokens JWT
const jwt = require('jsonwebtoken');
// Importation du pool de connexion à la base de données
const pool = require('../db');

// Création d'un routeur Express
const router = express.Router();

// Route pour l'inscription d'un nouvel utilisateur
router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  try {
    // Vérification si l'utilisateur existe déjà
    const userExists = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    if (userExists.rows.length > 0) {
      return res.status(400).json({ message: "L'utilisateur existe déjà" });
    }
    // Hachage du mot de passe avec un sel de 10 tours
    const hashedPassword = await bcrypt.hash(password, 10);
    // Insertion du nouvel utilisateur dans la base de données
    const newUser = await pool.query(
      'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username',
      [username, hashedPassword]
    );
    // Réponse avec les données de l'utilisateur créé
    res.status(201).json(newUser.rows[0]);
  } catch (err) {
    // Gestion des erreurs serveur
    res.status(500).json({ error: err.message });
  }
});

// Route pour la connexion
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    // Recherche de l'utilisateur par son nom d'utilisateur
    const user = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    if (user.rows.length === 0) {
      return res.status(400).json({ message: "Identifiants invalides" });
    }
    // Vérification du mot de passe
    const validPassword = await bcrypt.compare(password, user.rows[0].password_hash);
    if (!validPassword) {
      return res.status(400).json({ message: "Identifiants invalides" });
    }
    // Génération d'un token JWT valide pendant 24 heures
    const token = jwt.sign({ id: user.rows[0].id, username: user.rows[0].username }, process.env.JWT_SECRET, { expiresIn: '24h' });
    // Réponse avec le token et les infos de l'utilisateur
    res.json({ token, user: { id: user.rows[0].id, username: user.rows[0].username } });
  } catch (err) {
    // Gestion des erreurs serveur
    res.status(500).json({ error: err.message });
  }
});

// Exportation du routeur
module.exports = router;
