// Importation du module Pool de la bibliothèque 'pg' pour gérer les connexions PostgreSQL
const { Pool } = require('pg');
// Importation de 'dotenv' pour charger les variables d'environnement depuis le fichier .env
require('dotenv').config();

// Création d'une nouvelle instance de Pool avec la configuration de la base de données
const pool = new Pool({
  // Utilisation de l'URL de connexion fournie dans les variables d'environnement
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false } // OBLIGATOIRE pour Supabase en ligne. ssl permet la connexion à Supabase distant.
});

// Exportation de l'instance pool pour qu'elle puisse être utilisée dans d'autres parties de l'application
module.exports = pool;


