const express = require("express")
const app = express()

app.use(express.json())

app.get("/", (req, res) => {
  res.send("API RPG funcionando")
})

app.listen(3000, () => {
  console.log("Servidor corriendo en http://localhost:3000")
})

let personajes = []
let idActual = 1

app.post("/personajes", (req, res) => {
  const nuevoPersonaje = {
    id: idActual++,
    ...req.body,
  }

  personajes.push(nuevoPersonaje)

  res.json(nuevoPersonaje)
})

app.get("/personajes", (req, res) => {
  res.json(personajes)
})

app.get("/personajes/:id", (req, res) => {
  const personaje = personajes.find((p) => p.id == req.params.id)

  if (!personaje) {
    return res.status(404).json({ error: "No encontrado" })
  }

  res.json(personaje)
})
app.put("/personajes/:id", (req, res) => {
  const index = personajes.findIndex((p) => p.id == req.params.id)

  if (index === -1) {
    return res.status(404).json({ error: "No encontrado" })
  }

  personajes[index] = {
    ...personajes[index],
    ...req.body,
  }

  res.json(personajes[index])
})

app.delete("/personajes/:id", (req, res) => {
  const index = personajes.findIndex((p) => p.id == req.params.id)

  if (index === -1) {
    return res.status(404).json({ error: "No encontrado" })
  }

  personajes.splice(index, 1)

  res.json({ mensaje: "Personaje eliminado" })
})

function simularBatalla(p1, p2) {
  let vida1 = 100 + p1.fuerza * 2
  let vida2 = 100 + p2.fuerza * 2

  let log = []

  let atacante = p1.agilidad >= p2.agilidad ? p1 : p2
  let defensor = atacante === p1 ? p2 : p1

  while (vida1 > 0 && vida2 > 0) {
    let daño =
      atacante.fuerza + atacante.magia * 0.5 + atacante.conocimiento * 0.1
    let evasion = defensor.agilidad * 0.02

    if (Math.random() < evasion) {
      log.push(`${defensor.nombre} esquivó el ataque`)
    } else {
      if (defensor === p1) {
        vida1 -= daño
      } else {
        vida2 -= daño
      }

      log.push(`${atacante.nombre} hizo ${daño.toFixed(1)} de daño`)
    }

    ;[atacante, defensor] = [defensor, atacante]
  }

  let ganador = vida1 > 0 ? p1 : p2

  return {
    ganador: ganador.nombre,
    personaje1: p1.nombre,
    personaje2: p2.nombre,
    vidaRestante: Math.max(0, Math.max(vida1, vida2)),
    log,
  }
}

app.post("/batalla", (req, res) => {
  const { id1, id2 } = req.body

  const p1 = personajes.find((p) => p.id == id1)
  const p2 = personajes.find((p) => p.id == id2)

  if (!p1 || !p2) {
    return res.status(404).json({ error: "Personajes no encontrados" })
  }

  const resultado = simularBatalla(p1, p2)

  res.json(resultado)
})
