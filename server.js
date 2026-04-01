const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
app.use(express.json());
app.use(cors());

// Servir arquivos estáticos (frontend)
app.use(express.static(path.join(__dirname, "public")));

// Banco de dados
const db = new sqlite3.Database("./database.db");

// Criar tabela automaticamente
db.run(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    completed INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Criar tarefa
app.post("/tasks", (req, res) => {
  const { title } = req.body;

  if (!title || title.trim() === "") {
    return res.status(400).json({ error: "Título é obrigatório" });
  }

  db.run(
    "INSERT INTO tasks (title) VALUES (?)",
    [title.trim()],
    function (err) {
      if (err) return res.status(500).json(err);
      res.json({ id: this.lastID, title: title.trim(), completed: 0 });
    }
  );
});

// Listar tarefas
app.get("/tasks", (req, res) => {
  db.all("SELECT * FROM tasks ORDER BY created_at DESC", [], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

// Atualizar tarefa
app.put("/tasks/:id", (req, res) => {
  const { title, completed } = req.body;
  const { id } = req.params;

  if (title !== undefined) {
    db.run(
      "UPDATE tasks SET title = ?, completed = ? WHERE id = ?",
      [title, completed || 0, id],
      function (err) {
        if (err) return res.status(500).json(err);
        res.json({ message: "Atualizado!" });
      }
    );
  } else {
    db.run(
      "UPDATE tasks SET completed = ? WHERE id = ?",
      [completed, id],
      function (err) {
        if (err) return res.status(500).json(err);
        res.json({ message: "Atualizado!" });
      }
    );
  }
});

// Deletar tarefa
app.delete("/tasks/:id", (req, res) => {
  const { id } = req.params;

  db.run("DELETE FROM tasks WHERE id = ?", id, function (err) {
    if (err) return res.status(500).json(err);
    res.json({ message: "Deletado!" });
  });
});

// Servidor
app.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});
