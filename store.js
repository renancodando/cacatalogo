import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'

const examples = [
  [
    'Rosas de Amor',
    'Buquês',
    15990,
    'Rosas vermelhas e rosadas com folhagens, papel kraft e laço de cetim. Uma escolha romântica para surpreender.',
    'Mais vendido',
  ],
  [
    'Doce Margarida',
    'Arranjos',
    11990,
    'Margaridas brancas e folhagens em um arranjo delicado com base de cerâmica.',
    '',
  ],
  [
    'Tulipas Rosé',
    'Buquês',
    18990,
    'Tulipas em tons de rosa, envoltas em papel pastel e finalizadas com fita. Disponibilidade conforme a estação.',
    'Novidade',
  ],
  [
    'Jardim Secreto',
    'Vasos',
    14990,
    'Flores do campo em lilás, amarelo e branco acompanhadas de vaso decorativo.',
    '',
  ],
  [
    'Carinho em Flor',
    'Presentes',
    9990,
    'Rosas claras com cartão para sua mensagem e embalagem de presente.',
    '',
  ],
  [
    'Sol da Manhã',
    'Arranjos',
    12990,
    'Arranjo de flores alaranjadas e vermelhas com toques de amarelo em base de cerâmica.',
    '',
  ],
  [
    'Sonho Lilás',
    'Buquês',
    13990,
    'Flores lilás, rosa e branco com folhagens e acabamento em fita.',
    '',
  ],
  [
    'Feliz Primavera',
    'Presentes',
    16990,
    'Um buquê colorido de flores da estação acompanhado de cartão e caixa de chocolates.',
    '',
  ],
]
export function openStore(dir) {
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(dir + '/flora.db')
  db.exec(`CREATE TABLE IF NOT EXISTS products(
    id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, category TEXT NOT NULL,
    price INTEGER NOT NULL, description TEXT NOT NULL, badge TEXT NOT NULL,
    style INTEGER NOT NULL, visible INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings(id INTEGER PRIMARY KEY, phone TEXT NOT NULL);`)
  const insert = db.prepare(
    'INSERT INTO products(name, category, price, description, badge, style, visible) VALUES (?,?,?,?,?,?,?)',
  )
  if (!db.prepare('SELECT id FROM settings').get()) {
    db.exec("BEGIN; INSERT INTO settings VALUES(1,'');")
    examples.forEach((p, i) => insert.run(...p, i, 1))
    db.exec('COMMIT')
  }
  return {
    catalog(admin = false) {
      const products = db
        .prepare('SELECT * FROM products WHERE visible=1 OR ?=1 ORDER BY id')
        .all(+admin)
      return { products, ...db.prepare('SELECT phone FROM settings').get() }
    },
    setPhone(phone) {
      db.prepare('UPDATE settings SET phone=?').run(phone)
    },
    save(id, { name, category, price, description, badge, style, visible }) {
      const values = [name, category, price, description, badge, style, +visible]
      if (!id) return insert.run(...values).lastInsertRowid
      return db
        .prepare(
          'UPDATE products SET name=?,category=?,price=?,description=?,badge=?,style=?,visible=? WHERE id=?',
        )
        .run(...values, id).changes
        ? id
        : null
    },
    remove(id) {
      return db.prepare('DELETE FROM products WHERE id=?').run(id).changes
    },
  }
}
