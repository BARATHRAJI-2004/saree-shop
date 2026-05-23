import defaultSarees from '../data/sarees';

const SAREES_KEY = 'srilakshmi_sarees';
const QUERIES_KEY = 'srilakshmi_queries';
const ADMIN_KEY = 'srilakshmi_admin';
const AUTH_KEY = 'srilakshmi_auth';

// Initialize data on first load
export function initializeData() {
  if (!localStorage.getItem(SAREES_KEY)) {
    localStorage.setItem(SAREES_KEY, JSON.stringify(defaultSarees));
  }
  if (!localStorage.getItem(QUERIES_KEY)) {
    localStorage.setItem(QUERIES_KEY, JSON.stringify([]));
  }
  if (!localStorage.getItem(ADMIN_KEY)) {
    localStorage.setItem(ADMIN_KEY, JSON.stringify({
      username: 'admin',
      password: 'admin123',
      name: 'Admin'
    }));
  }
}

// Sarees CRUD
export function getSarees() {
  const data = localStorage.getItem(SAREES_KEY);
  return data ? JSON.parse(data) : defaultSarees;
}

export function getSareeById(id) {
  const sarees = getSarees();
  return sarees.find(s => s.id === parseInt(id));
}

export function saveSarees(sarees) {
  localStorage.setItem(SAREES_KEY, JSON.stringify(sarees));
}

export function addSaree(saree) {
  const sarees = getSarees();
  const newId = sarees.length > 0 ? Math.max(...sarees.map(s => s.id)) + 1 : 1;
  const newSaree = { ...saree, id: newId };
  sarees.push(newSaree);
  saveSarees(sarees);
  return newSaree;
}

export function updateSaree(id, updatedData) {
  const sarees = getSarees();
  const index = sarees.findIndex(s => s.id === parseInt(id));
  if (index !== -1) {
    sarees[index] = { ...sarees[index], ...updatedData };
    saveSarees(sarees);
    return sarees[index];
  }
  return null;
}

export function deleteSaree(id) {
  const sarees = getSarees();
  const filtered = sarees.filter(s => s.id !== parseInt(id));
  saveSarees(filtered);
}

// Queries CRUD
export function getQueries() {
  const data = localStorage.getItem(QUERIES_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveQuery(query) {
  const queries = getQueries();
  const newQuery = {
    ...query,
    id: queries.length > 0 ? Math.max(...queries.map(q => q.id)) + 1 : 1,
    date: new Date().toISOString(),
    status: 'New'
  };
  queries.unshift(newQuery);
  localStorage.setItem(QUERIES_KEY, JSON.stringify(queries));
  return newQuery;
}

export function updateQueryStatus(id, status) {
  const queries = getQueries();
  const index = queries.findIndex(q => q.id === parseInt(id));
  if (index !== -1) {
    queries[index].status = status;
    localStorage.setItem(QUERIES_KEY, JSON.stringify(queries));
    return queries[index];
  }
  return null;
}

export function deleteQuery(id) {
  const queries = getQueries();
  const filtered = queries.filter(q => q.id !== parseInt(id));
  localStorage.setItem(QUERIES_KEY, JSON.stringify(filtered));
}

// Auth
export function adminLogin(username, password) {
  const admin = JSON.parse(localStorage.getItem(ADMIN_KEY));
  if (admin && admin.username === username && admin.password === password) {
    const token = btoa(`${username}:${Date.now()}`);
    localStorage.setItem(AUTH_KEY, token);
    return { success: true, token, name: admin.name };
  }
  return { success: false };
}

export function adminLogout() {
  localStorage.removeItem(AUTH_KEY);
}

export function isAdminLoggedIn() {
  return !!localStorage.getItem(AUTH_KEY);
}

export function getAuthToken() {
  return localStorage.getItem(AUTH_KEY);
}
