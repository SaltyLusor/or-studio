
/* ========================================
   OR STUDIO - BACKEND SERVER
======================================== */

// 1. Bibliotheken importieren
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const nodemailer = require("nodemailer");

// 2. Umgebungsvariablen laden
dotenv.config();

// 3. Express-Anwendung erstellen
const app = express();

// 4. Port festlegen
const PORT = process.env.PORT || 3000;


// ======================================
// E-MAIL KONFIGURATION
// ======================================

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,

    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

transporter.verify()
    .then(() => {
        console.log("SMTP-Verbindung erfolgreich hergestellt.");
    })
    .catch((error) => {
        console.error("SMTP-Verbindung fehlgeschlagen:");
        console.error(error.message);
    });


/* ========================================
   MIDDLEWARE
======================================== */

// Sicherheitsheader
app.use(helmet());

// JSON-Daten verarbeiten
app.use(express.json({
    limit: "10kb"
}));

// CORS konfigurieren
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://127.0.0.1:5500"
}));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false
});

app.use(limiter);


/* ========================================
   API ROUTES
======================================== */

// Startseite
app.get("/", (req, res) => {

    res.json({
        success: true,
        message: "Willkommen bei OR Studio!",
        status: "Backend läuft erfolgreich."
    });

});


// Health Check
app.get("/api/health", (req, res) => {

    res.status(200).json({
        success: true,
        message: "OR Studio API ist erreichbar.",
        timestamp: new Date().toISOString()
    });

});



// ========================================
// CONTACT API
// ========================================

app.post("/api/contact", async (req, res) => {
    const { name, email, subject, message, website } = req.body || {};

    // Honeypot: Bots werden scheinbar erfolgreich verarbeitet
    if (website) {
        return res.status(200).json({
            success: true,
            message: "Deine Nachricht wurde verarbeitet."
        });
    }

    // Eingaben bereinigen
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim() : "";
    const cleanSubject = typeof subject === "string" ? subject.trim() : "";
    const cleanMessage = typeof message === "string" ? message.trim() : "";

    // Pflichtfelder prüfen
    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
        return res.status(400).json({
            success: false,
            message: "Bitte fülle alle Felder aus."
        });
    }

    // Maximale Zeichenlängen prüfen
    if (
        cleanName.length > 100 ||
        cleanEmail.length > 254 ||
        cleanSubject.length > 150 ||
        cleanMessage.length > 5000
    ) {
        return res.status(400).json({
            success: false,
            message: "Ein oder mehrere Felder sind zu lang."
        });
    }

    // E-Mail-Adresse validieren
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
        return res.status(400).json({
            success: false,
            message: "Bitte gib eine gültige E-Mail-Adresse ein."
        });
    }

    // E-Mail erstellen und versenden
    try {
        await transporter.sendMail({
            from: `"OR Studio" <${process.env.SMTP_USER}>`,
            to: process.env.CONTACT_RECEIVER,
            replyTo: cleanEmail,
            subject: `[OR Studio Kontakt] ${cleanSubject}`,

            text: `
Neue Kontaktanfrage über OR Studio

Name: ${cleanName}
E-Mail: ${cleanEmail}
Betreff: ${cleanSubject}

Nachricht:
${cleanMessage}
            `
        });

        console.log("Kontaktanfrage erfolgreich versendet.");

        return res.status(200).json({
            success: true,
            message: "Vielen Dank! Deine Nachricht wurde erfolgreich versendet."
        });

    } catch (error) {
        console.error("E-Mail-Versand fehlgeschlagen:", error.message);

        return res.status(500).json({
            success: false,
            message: "Deine Nachricht konnte momentan nicht versendet werden."
        });
    }
});


/* ========================================
   SERVER STARTEN
======================================== */

app.listen(PORT, () => {

    console.log("------------------------------------");
    console.log("OR STUDIO BACKEND");
    console.log("------------------------------------");

    console.log(`Server läuft auf Port ${PORT}`);
    console.log(`http://localhost:${PORT}`);

    console.log("------------------------------------");

});
