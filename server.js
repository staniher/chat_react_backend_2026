// Importation du module Express pour créer le serveur web
const express = require('express');
// Importation du module http intégré à Node.js pour créer un serveur HTTP
const http = require('http');
// Importation de la classe Server de socket.io pour activer les communications en temps réel
const { Server } = require('socket.io');
// Importation du module cors pour autoriser les requêtes cross-origin
const cors = require('cors');
// Importation de dotenv pour gérer les variables d'environnement
require('dotenv').config();

// Initialisation de l'application Express
const app = express();
// Création du serveur HTTP en utilisant l'application Express
const server = http.createServer(app);
// Initialisation de Socket.IO sur le serveur HTTP avec configuration CORS
const io = new Server(server, {
  cors: {
    // Autorisation de l'origine du frontend (Vite par défaut sur le port 5173)
    origin: [
      "http://localhost:5173",
      "https://chat-react-frontend-2026.vercel.app/" //frontend en ligne
    ],
    
    // Méthodes HTTP autorisées
    methods: ["GET", "POST"]
  }
});

// Utilisation du middleware CORS pour toutes les routes Express
app.use(cors());
// Utilisation du middleware express.json pour analyser les corps de requête JSON
app.use(express.json());

// Importation des routes d'authentification et de messages
const authRoutes = require('./routes/auth');
const messageRoutes = require('./routes/messages');
// Importation de la logique Socket.IO
const socketLogic = require('./socket');

// Utilisation des routes dans l'application Express
app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);

// Initialisation de la logique Socket.IO avec l'instance io
socketLogic(io);

// Définition du port du serveur (depuis .env ou 5000 par défaut)
const PORT = process.env.PORT || 5000;

// Route de base pour vérifier que le serveur fonctionne
app.get('/', (req, res) => {
  res.send('Serveur Chat en ligne');
});

// Écoute du serveur sur le port spécifié
server.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});

// Exportation de io pour une utilisation ultérieure (si besoin)
module.exports = { app, server, io };
