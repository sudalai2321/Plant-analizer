import { randomUUID } from 'node:crypto';
import { Diagnosis } from '../models/Diagnosis.js';
import { isDatabaseConnected } from '../db.js';

const memoryRecords = [];

export async function createDiagnosis(data) {
  if (isDatabaseConnected()) return Diagnosis.create(data);

  const record = { _id: randomUUID(), ...data, createdAt: new Date(), updatedAt: new Date() };
  memoryRecords.unshift(record);
  return record;
}

export async function listDiagnoses(farmerName) {
  if (isDatabaseConnected()) {
    const query = farmerName ? { farmerName: new RegExp(`^${escapeRegex(farmerName)}$`, 'i') } : {};
    return Diagnosis.find(query).sort({ createdAt: -1 }).limit(30).lean();
  }

  return memoryRecords
    .filter((item) => !farmerName || item.farmerName.toLowerCase() === farmerName.toLowerCase())
    .slice(0, 30);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
