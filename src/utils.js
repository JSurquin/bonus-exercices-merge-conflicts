// Utilitaires partagés
function formatDate(date) {
  return new Date(date).toLocaleDateString("fr-FR");
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "");
}

function paginate(array, page = 1, perPage = 10) {
  const start = (page - 1) * perPage;
  return {
    data: array.slice(start, start + perPage),
    total: array.length,
    page,
    perPage,
    totalPages: Math.ceil(array.length / perPage),
  };
}

function deepMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === "object") {
      target[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

module.exports = { formatDate, slugify, paginate, deepMerge };
