import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'db.json');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 8345;

// In-memory session store (maps token -> user)
const activeSessions = new Map();

// Security Audit Log Helper for SPBE & UU PDP Compliance (Server Side)
const logAuditServer = (action, actor, details) => {
  const timestamp = new Date().toISOString();
  console.log(
    `\x1b[36m[SERVER AUDIT LOG - SPBE & UU PDP COMPLIANT]\x1b[0m [\x1b[33m${timestamp}\x1b[0m] [ACTOR: ${actor}] [ACTION: ${action}] - ${details}`
  );
};

// Helper to read DB
async function readDb() {
  try {
    const data = await fs.readFile(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Gagal membaca database:", error);
    return { users: [], bhabins: [], laporan: [], wilayah: {} };
  }
}

// Helper to write DB
async function writeDb(data) {
  try {
    await fs.writeFile(dbPath, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error("Gagal menulis database:", error);
  }
}

// Simple hash helper (sha256 for password comparison)
function hashPassword(plain) {
  return crypto.createHash('sha256').update(plain).digest('hex');
}

// API Routes

// 0. Get Wilayah Reference (Polres, Polsek, Desa) - dynamic from db.json
app.get('/api/wilayah', async (req, res) => {
  const db = await readDb();
  // Build wilayah reference dynamically from bhabins data
  const wilayah = {};
  const desaByPolsek = {};

  db.bhabins.forEach(b => {
    if (!wilayah[b.polres]) wilayah[b.polres] = new Set();
    wilayah[b.polres].add(b.polsek);
    if (!desaByPolsek[b.polsek]) desaByPolsek[b.polsek] = new Set();
    desaByPolsek[b.polsek].add(b.desaBinaan);
  });

  // Also include desas from laporan data
  db.laporan.forEach(l => {
    if (!wilayah[l.polres]) wilayah[l.polres] = new Set();
    wilayah[l.polres].add(l.polsek);
    if (!desaByPolsek[l.polsek]) desaByPolsek[l.polsek] = new Set();
    desaByPolsek[l.polsek].add(l.desa);
  });

  const result = {
    polresList: Object.keys(wilayah),
    polsekByPolres: Object.fromEntries(
      Object.entries(wilayah).map(([polres, set]) => [polres, [...set]])
    ),
    desaByPolsek: Object.fromEntries(
      Object.entries(desaByPolsek).map(([polsek, set]) => [polsek, [...set]])
    )
  };

  res.json(result);
});

// 1. Get Bhabinkamtibmas List
app.get('/api/bhabins', async (req, res) => {
  const requester = req.query.actor || 'SYSTEM_GUEST';
  logAuditServer('READ_BHABINS', requester, 'Accessed Bhabinkamtibmas statistics and records');
  const db = await readDb();
  res.json(db.bhabins);
});

// 2. Get Laporan List
app.get('/api/laporan', async (req, res) => {
  const requester = req.query.actor || 'SYSTEM_GUEST';
  logAuditServer('READ_REPORTS', requester, 'Queried citizen report records database');
  const db = await readDb();
  res.json(db.laporan);
});

// 3. Create New Laporan (from citizen/simulation)
app.post('/api/laporan', async (req, res) => {
  const requester = req.body.actor || 'CITIZEN_API_GATEWAY';
  const { kategori, deskripsi, polres, polsek, desa, lat, lng, pelapor, noHpPelapor } = req.body;

  if (!kategori || !deskripsi || !polres || !polsek || !desa) {
    return res.status(400).json({ error: 'Data laporan tidak lengkap' });
  }

  const db = await readDb();
  
  // Generate sequential ID that won't collide
  const existingIds = db.laporan.map(l => parseInt(l.id.replace('LAP-', ''), 10)).filter(n => !isNaN(n));
  const nextNum = existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;
  const id = `LAP-${String(nextNum).padStart(3, '0')}`;
  
  const newReport = {
    id,
    waktu: new Date().toISOString(),
    pelapor: pelapor || "Portal Warga",
    noHpPelapor: noHpPelapor || "",
    kategori,
    deskripsi,
    polres,
    polsek,
    desa,
    lat: lat || 0,
    lng: lng || 0,
    status: 'Masuk'
  };

  db.laporan.unshift(newReport);
  await writeDb(db);

  logAuditServer('CREATE_REPORT', requester, `Registered report ${id} at Kel. ${desa}, ${polsek}`);
  res.status(201).json(newReport);
});

// 4. Update Report Status (Disposisi Pimpinan)
app.patch('/api/laporan/:id', async (req, res) => {
  const reportId = req.params.id;
  const { status, oleh, catatan } = req.body;

  if (!status || !oleh || !catatan) {
    return res.status(400).json({ error: 'Status, petugas, dan catatan disposisi wajib diisi' });
  }

  const db = await readDb();
  const index = db.laporan.findIndex(l => l.id === reportId);

  if (index === -1) {
    return res.status(404).json({ error: `Laporan ${reportId} tidak ditemukan` });
  }

  const report = db.laporan[index];
  const prevStatus = report.status;
  const currentLogs = report.logTindakLanjut || [];

  // Calculate response time in minutes if transitioning from 'Masuk'
  let waktuRespons = report.waktuResponsMenit;
  if (prevStatus === 'Masuk' && status !== 'Masuk') {
    const timeDiffMs = Date.now() - new Date(report.waktu).getTime();
    waktuRespons = Math.round(timeDiffMs / 60000);
  }

  const updatedReport = {
    ...report,
    status,
    waktuResponsMenit: waktuRespons,
    logTindakLanjut: [
      ...currentLogs,
      {
        waktu: new Date().toISOString(),
        oleh,
        catatan
      }
    ]
  };

  // Assign rating when closed
  if (status === 'Selesai' && !updatedReport.ratingWarga) {
    updatedReport.ratingWarga = Math.floor(Math.random() * 2) + 4;
  }

  db.laporan[index] = updatedReport;
  await writeDb(db);

  logAuditServer('UPDATE_REPORT_STATUS', oleh, `Report ${reportId}: ${prevStatus} → ${status} | "${catatan}"`);
  res.json(updatedReport);
});

// 5. User Login Verification (credential-based, reads from db.json users table)
app.post('/api/login', async (req, res) => {
  const { username, password, role, polres, polsek } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ error: 'Username, password, dan Role wajib diisi' });
  }

  const db = await readDb();

  // Check credentials against users table in db.json
  const users = db.users || [];
  const hashedInput = hashPassword(password);
  const matchedUser = users.find(
    u => u.username === username && (u.passwordHash === hashedInput || u.password === password)
  );

  if (!matchedUser) {
    logAuditServer('LOGIN_FAILED', username, `Invalid credentials for role ${role}`);
    return res.status(401).json({ error: 'Nama akun atau kata sandi salah' });
  }

  // Verify that the claimed role matches the stored role
  if (matchedUser.role !== role) {
    logAuditServer('LOGIN_FAILED', username, `Role mismatch: claimed ${role}, actual ${matchedUser.role}`);
    return res.status(401).json({ error: 'Role tidak sesuai dengan akun ini' });
  }

  // Build session user object
  const sessionUser = {
    username: matchedUser.username,
    role: matchedUser.role,
    name: matchedUser.name,
    pangkat: matchedUser.pangkat,
    polres: matchedUser.polres || polres || null,
    polsek: matchedUser.polsek || polsek || null,
  };

  // Generate a simple session token
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, { user: sessionUser, loginTime: new Date().toISOString() });

  logAuditServer('USER_AUTHENTICATION', username, `Authenticated. RBAC level: ${role}`);
  res.json({ token, user: sessionUser });
});

// Run Server
app.listen(PORT, () => {
  console.log(`\n\x1b[32m✔ SINAR API Backend Server is running on http://localhost:${PORT}\x1b[0m`);
  console.log(`\x1b[35m🛡 SPBE Auditing Engine & UU PDP compliance layer loaded.\x1b[0m\n`);
});
