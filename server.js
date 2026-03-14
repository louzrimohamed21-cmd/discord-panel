require("dotenv").config();

const express = require("express");
const path = require("path");

const { getGuildConfig, updateGuildConfig } = require("./configStore");
const { saveReactionRoleMessage, deleteReactionRoleMessage } = require("./reactionRolesStore");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(express.static(path.join(__dirname)));

function esc(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function selected(a, b) {
  return String(a) === String(b) ? "selected" : "";
}

function boolSelect(name, value) {
  return `
<select name="${name}">
<option value="true" ${selected(true, value)}>Activé</option>
<option value="false" ${selected(false, value)}>Désactivé</option>
</select>
`;
}

function nl2br(text = "") {
  return esc(text).replaceAll("\n", "<br>");
}

async function discordApi(path, options = {}) {
  const res = await fetch(`https://discord.com/api/v10${path}`, {
    ...options,
    headers: {
      Authorization: `Bot ${process.env.TOKEN}`,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  let data = null;

  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error(`Discord API ${res.status}`);
  }

  return data;
}

function layout(title, content) {
  return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>${title}</title>
<style>
body{
background:#0f1117;
color:white;
font-family:Arial;
padding:40px;
}
a{
color:#5865f2;
}
</style>
</head>
<body>

<h1>Astiva Bot Dashboard</h1>

${content}

</body>
</html>
`;
}

app.get("/", (req, res) => {

const content = `
<h2>Entrer l'ID du serveur</h2>

<form action="/dashboard">
<input name="guildId" placeholder="ID du serveur" required/>
<button>Entrer</button>
</form>
`;

res.send(layout("Accueil", content));

});

app.get("/dashboard", (req, res) => {

const guildId = req.query.guildId;

if (!guildId) {
return res.redirect("/");
}

const cfg = getGuildConfig(guildId);

const content = `
<h2>Dashboard serveur</h2>

<p>ID serveur : ${esc(guildId)}</p>

<h3>Message bienvenue</h3>

<form method="post" action="/save/welcome">

<input type="hidden" name="guildId" value="${guildId}">

<input name="welcomeChannelId" placeholder="ID salon" value="${esc(cfg.welcomeChannelId || "")}">

<textarea name="welcomeMessage">${esc(cfg.welcomeMessage || "")}</textarea>

<button>Sauvegarder</button>

</form>
`;

res.send(layout("Dashboard", content));

});

app.post("/save/welcome", (req, res) => {

const { guildId, welcomeChannelId, welcomeMessage } = req.body;

updateGuildConfig(guildId, {
welcomeChannelId,
welcomeMessage
});

res.redirect(`/dashboard?guildId=${guildId}`);

});

app.get("/status", (req,res)=>{
res.send("Dashboard online");
});

/*
IMPORTANT POUR RENDER
*/

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
console.log("Dashboard lancé sur le port " + PORT);
});