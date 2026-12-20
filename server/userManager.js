const { buildUserManagerHtml } = require("./userManagerHtml");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const {
  applyActiveUserSelection,
  resolveActiveUserPath,
  writeActiveUserSelection,
} = require("../modules/user-db-selection");

const DEFAULT_MAX_BODY_BYTES = 50 * 1024 * 1024;
const DEFAULT_MAX_BACKUPS = 25;
const ARCHIVED_PROFILE_FIELDS = ["officialSnapshot", "officialJoinLobbySnapshot", "officialPacketSnapshot"];

function createUserManager(options) {
  const config = {
    basePath: normalizeBasePath(options.basePath || "/user-manager"),
    allowRemote: options.allowRemote === true,
    maxBodyBytes: Number(options.maxBodyBytes || DEFAULT_MAX_BODY_BYTES),
    maxBackups: Number(options.maxBackups || DEFAULT_MAX_BACKUPS),
    userDb: options.userDb,
    userDbPath: options.userDbPath,
    activeUserPath: resolveActiveUserPath(options.userDbPath, options.activeUserPath || ""),
    saveUserDb: options.saveUserDb,
    ensureUserDefaults: options.ensureUserDefaults || ((user) => user),
    makeAccessToken: options.makeAccessToken || (() => crypto.randomBytes(16).toString("hex")),
    makeToken: options.makeToken || ((prefix) => `${prefix}_${crypto.randomBytes(24).toString("hex")}`),
    invalidateJoinLobbyAckPayloadCache:
      typeof options.invalidateJoinLobbyAckPayloadCache === "function" ? options.invalidateJoinLobbyAckPayloadCache : null,
  };
  const html = buildUserManagerHtml(config.basePath);

  async function handle(req, res) {
    const requestUrl = new URL(req.url || "/", "http://127.0.0.1");
    const pathname = requestUrl.pathname;
    if (!matchesBasePath(pathname, config.basePath)) return false;

    if (!config.allowRemote && !isLoopback(req.socket && req.socket.remoteAddress)) {
      sendJson(res, 403, { error: "User manager is restricted to loopback requests." });
      return true;
    }

    if (req.method === "OPTIONS") {
      sendJson(res, 204, null);
      return true;
    }

    try {
      await routeRequest(config, html, req, res, requestUrl);
    } catch (err) {
      sendJson(res, err.statusCode || 500, { error: err.message || "User manager request failed." });
    }
    return true;
  }

  return { handle, basePath: config.basePath };
}

async function routeRequest(config, html, req, res, requestUrl) {
  const pathname = requestUrl.pathname.replace(/\/+$/, "") || "/";
  const basePath = config.basePath;
  const apiPath = `${basePath}/api`;

  if (req.method === "GET" && (pathname === basePath || pathname === `${basePath}/index.html`)) {
    sendHtml(res, html);
    return;
  }

  if (!pathname.startsWith(`${apiPath}/`) && pathname !== apiPath) {
    sendJson(res, 404, { error: "No user manager route found." });
    return;
  }

  if (req.method === "GET" && pathname === `${apiPath}/health`) {
    sendJson(res, 200, buildHealth(config));
    return;
  }

  if (pathname === `${apiPath}/users`) {
    if (req.method === "GET") {
      sendJson(res, 200, { users: buildUserSummaries(config.userDb), meta: buildDbMeta(config.userDb, config.userDbPath) });
      return;
    }
    if (req.method === "POST") {
      const body = await readJsonBody(req, config.maxBodyBytes, { allowEmpty: true });
      const user = createUser(config, body || {});
      persist(config, "create");
      sendJson(res, 201, { user: buildUserSummary(config.userDb, user), users: buildUserSummaries(config.userDb), meta: buildDbMeta(config.userDb, config.userDbPath) });
      return;
    }
  }

  if (req.method === "POST" && pathname === `${apiPath}/users/delete-selected`) {
    const body = await readJsonBody(req, config.maxBodyBytes);
    const deletedUserUids = deleteUsers(config.userDb, body && body.userUids);
    rebuildUserDbIndexes(config.userDb);
    persist(config, "delete-users");
    sendJson(res, 200, {
      deletedUserUids,
      users: buildUserSummaries(config.userDb),
      meta: buildDbMeta(config.userDb, config.userDbPath),
    });
    return;
  }

  if (req.method === "POST" && pathname === `${apiPath}/users/import-json-profile`) {
    const body = await readJsonBody(req, config.maxBodyBytes);
    const imported = importUserFromJsonDb(config, body && body.db ? body.db : body);
    rebuildUserDbIndexes(config.userDb);
    persist(config, "import-json-profile");
    sendJson(res, 201, {
      user: buildUserSummary(config.userDb, imported.user),
      sourceUserUid: imported.sourceUserUid,
      users: buildUserSummaries(config.userDb),
      meta: buildDbMeta(config.userDb, config.userDbPath),
    });
    return;
  }

  if (pathname === `${apiPath}/db`) {
    if (req.method === "GET") {
      sendJson(res, 200, { db: config.userDb, users: buildUserSummaries(config.userDb), meta: buildDbMeta(config.userDb, config.userDbPath) });
      return;
    }
    if (req.method === "PUT") {
      const nextDb = await readJsonBody(req, config.maxBodyBytes);
      replaceUserDb(config.userDb, nextDb);
      rebuildUserDbIndexes(config.userDb);
      persist(config, "replace-db");
      sendJson(res, 200, { users: buildUserSummaries(config.userDb), meta: buildDbMeta(config.userDb, config.userDbPath) });
      return;
    }
  }

  if (req.method === "POST" && pathname === `${apiPath}/reload`) {
    reloadUserDb(config);
    sendJson(res, 200, { users: buildUserSummaries(config.userDb), meta: buildDbMeta(config.userDb, config.userDbPath) });
    return;
  }

  const userMatch = pathname.match(new RegExp(`^${escapeRegExp(apiPath)}/users/([^/]+)(?:/([^/]+))?$`));
  if (!userMatch) {
    sendJson(res, 404, { error: "No user manager route found." });
    return;
  }

  const uid = decodeURIComponent(userMatch[1]);
  const action = userMatch[2] ? decodeURIComponent(userMatch[2]) : "";

  if (!action) {
    if (req.method === "GET") {
      const user = getRequiredUser(config.userDb, uid);
      const editorView = requestUrl.searchParams.get("view") === "editor";
      const projected = editorView ? buildEditableUser(user) : { user, omittedFields: [] };
      sendJson(res, 200, { ...projected, meta: buildDbMeta(config.userDb, config.userDbPath) });
      return;
    }
    if (req.method === "PUT") {
      const body = await readJsonBody(req, config.maxBodyBytes);
      const wrappedUser = body && body.user && typeof body.user === "object" ? body.user : body;
      const user = replaceUser(config.userDb, uid, wrappedUser, {
        preserveArchivedFields: Boolean(body && body.preserveArchivedFields),
      });
      rebuildUserDbIndexes(config.userDb);
      persist(config, "save-user");
      sendJson(res, 200, { user: buildUserSummary(config.userDb, user), users: buildUserSummaries(config.userDb), meta: buildDbMeta(config.userDb, config.userDbPath) });
      return;
    }
    if (req.method === "DELETE") {
      deleteUser(config.userDb, uid);
      rebuildUserDbIndexes(config.userDb);
      persist(config, "delete-user");
      sendJson(res, 200, { deletedUserUid: uid, users: buildUserSummaries(config.userDb), meta: buildDbMeta(config.userDb, config.userDbPath) });
      return;
    }
  }

  if (req.method === "GET" && action === "export-json") {
    sendJson(res, 200, buildSingleUserExport(config.userDb, uid));
    return;
  }

  if (req.method === "POST" && action === "clone") {
    const body = await readJsonBody(req, config.maxBodyBytes, { allowEmpty: true });
    const user = cloneUser(config, uid, body || {});
    rebuildUserDbIndexes(config.userDb);
    persist(config, "clone-user");
    sendJson(res, 201, { user: buildUserSummary(config.userDb, user), users: buildUserSummaries(config.userDb), meta: buildDbMeta(config.userDb, config.userDbPath) });
    return;
  }

  if (req.method === "POST" && action === "switch") {
    const user = switchActiveUser(config.userDb, uid);
    persistActiveSelection(config, "switch-user");
    sendJson(res, 200, { user: buildUserSummary(config.userDb, user), users: buildUserSummaries(config.userDb), meta: buildDbMeta(config.userDb, config.userDbPath) });
    return;
  }

  if (req.method === "POST" && action === "tokens") {
    const user = getRequiredUser(config.userDb, uid);
    user.accessToken = config.makeAccessToken();
    user.reconnectKey = config.makeToken("rck");
    user.lastTokenIssuedAt = new Date().toISOString();
    rebuildUserDbIndexes(config.userDb);
    persist(config, "tokens");
    sendJson(res, 200, { user: buildUserSummary(config.userDb, user), users: buildUserSummaries(config.userDb), meta: buildDbMeta(config.userDb, config.userDbPath) });
    return;
  }

  if (req.method === "POST" && action === "repair") {
    const user = getRequiredUser(config.userDb, uid);
    config.ensureUserDefaults(user);
    rebuildUserDbIndexes(config.userDb);
    persist(config, "repair-user");
    sendJson(res, 200, { user: buildUserSummary(config.userDb, user), users: buildUserSummaries(config.userDb), meta: buildDbMeta(config.userDb, config.userDbPath) });
    return;
  }

  sendJson(res, 405, { error: "Method not allowed." });
}

function createUser(config, body) {
  const userUid = allocateNumericId(config.userDb, "nextUserUid", "1000000001", (candidate) => config.userDb.users[String(candidate)]);
  const friendCode = allocateNumericId(config.userDb, "nextFriendCode", "10000001", (candidate) =>
    Object.values(config.userDb.users || {}).some((user) => user && String(user.friendCode || "") === String(candidate))
  );
  const now = new Date().toISOString();
  const user = {
    userUid,
    friendCode,
    nickname: nonEmpty(body.nickname) || "LocalAdmin",
    createdAt: now,
    lastLoginAt: "",
    level: 1,
    exp: "0",
    authLevel: 1,
    accessToken: config.makeAccessToken(),
    reconnectKey: config.makeToken("rck"),
    lastTokenIssuedAt: now,
  };
  config.ensureUserDefaults(user);
  config.userDb.users[userUid] = user;
  if (!nonEmpty(config.userDb.activeUserUid)) config.userDb.activeUserUid = userUid;
  rebuildUserDbIndexes(config.userDb);
  return user;
}

function cloneUser(config, uid, body) {
  const source = getRequiredUser(config.userDb, uid);
  const clone = deepClone(source);
  clone.userUid = allocateNumericId(config.userDb, "nextUserUid", "1000000001", (candidate) => config.userDb.users[String(candidate)]);
  clone.friendCode = allocateNumericId(config.userDb, "nextFriendCode", "10000001", (candidate) =>
    Object.values(config.userDb.users || {}).some((user) => user && String(user.friendCode || "") === String(candidate))
  );
  clone.nickname = nonEmpty(body.nickname) || `${source.nickname || "LocalAdmin"} Copy`;
  clone.createdAt = new Date().toISOString();
  clone.lastLoginAt = "";
  clone.lastJoinAt = "";
  clone.accessToken = config.makeAccessToken();
  clone.reconnectKey = config.makeToken("rck");
  clone.lastTokenIssuedAt = clone.createdAt;
  delete clone.steamAccountId;
  delete clone.steamLoginKey;
  delete clone.steamStableId;
  delete clone.steamLoginTicketHash;
  delete clone.deviceUid;
  config.userDb.users[clone.userUid] = clone;
  return clone;
}

function importUserFromJsonDb(config, incomingDb) {
  const sourceUid = chooseImportSourceUserUid(incomingDb);
  const source = incomingDb.users[sourceUid];
  const imported = deepClone(source);
  const originalUserUid = nonEmpty(imported.userUid) || sourceUid;
  const originalFriendCode = nonEmpty(imported.friendCode);
  const now = new Date().toISOString();
  const userUid = allocateNumericId(config.userDb, "nextUserUid", "1000000001", (candidate) => config.userDb.users[String(candidate)]);
  const friendCode = allocateNumericId(config.userDb, "nextFriendCode", "10000001", (candidate) =>
    Object.values(config.userDb.users || {}).some((user) => user && String(user.friendCode || "") === String(candidate))
  );

  imported.userUid = userUid;
  imported.friendCode = friendCode;
  imported.nickname = nonEmpty(imported.nickname) || "ImportedProfile";
  imported.createdAt = now;
  imported.lastLoginAt = "";
  imported.lastJoinAt = "";
  imported.accessToken = config.makeAccessToken();
  imported.reconnectKey = config.makeToken("rck");
  imported.lastTokenIssuedAt = now;
  imported.importedFromUsersJson = {
    importedAt: now,
    sourceUserUid: originalUserUid,
    sourceFriendCode: originalFriendCode,
    sourceActiveUserUid: nonEmpty(incomingDb.activeUserUid),
    localUserUid: userUid,
    localFriendCode: friendCode,
  };
  if (imported.officialImport && typeof imported.officialImport === "object") {
    imported.officialImport = {
      ...imported.officialImport,
      copiedJsonImportedAt: now,
      copiedJsonSourceUserUid: originalUserUid,
      localUserUid: userUid,
      localFriendCode: friendCode,
    };
  }
  delete imported.steamAccountId;
  delete imported.steamLoginKey;
  delete imported.steamStableId;
  delete imported.steamLoginTicketHash;
  delete imported.deviceUid;

  retargetUnitOwnership(imported, userUid);
  config.ensureUserDefaults(imported);
  retargetUnitOwnership(imported, userUid);

  config.userDb.users[userUid] = imported;
  config.userDb.activeUserUid = userUid;
  return { user: imported, sourceUserUid: sourceUid };
}

function chooseImportSourceUserUid(incomingDb) {
  if (!incomingDb || typeof incomingDb !== "object" || Array.isArray(incomingDb)) {
    throw httpError(400, "Imported JSON must be a users.json database object.");
  }
  const users = incomingDb.users && typeof incomingDb.users === "object" && !Array.isArray(incomingDb.users) ? incomingDb.users : null;
  if (!users) throw httpError(400, "Imported JSON is missing a users object.");

  const activeUid = nonEmpty(incomingDb.activeUserUid);
  if (activeUid && users[activeUid]) return activeUid;

  const entries = Object.entries(users).filter(([, user]) => user && typeof user === "object" && !Array.isArray(user));
  if (entries.length === 1) return entries[0][0];
  if (entries.length === 0) throw httpError(400, "Imported users.json does not contain any profiles.");
  throw httpError(400, "Imported users.json has multiple profiles and no activeUserUid; switch to the profile you want before copying it.");
}

function replaceUser(userDb, currentUid, incoming, options = {}) {
  if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) {
    throw httpError(400, "User profile must be a JSON object.");
  }
  const existing = getRequiredUser(userDb, currentUid);
  const user = deepClone(incoming);
  if (options.preserveArchivedFields) {
    for (const field of ARCHIVED_PROFILE_FIELDS) {
      if (!Object.prototype.hasOwnProperty.call(user, field) && Object.prototype.hasOwnProperty.call(existing, field)) {
        user[field] = existing[field];
      }
    }
  }
  const nextUid = nonEmpty(user.userUid) || currentUid;
  user.userUid = nextUid;
  if (nextUid !== currentUid && userDb.users[nextUid]) {
    throw httpError(409, `User UID ${nextUid} already exists.`);
  }
  delete userDb.users[currentUid];
  userDb.users[nextUid] = user;
  if (String(userDb.activeUserUid || "") === currentUid) userDb.activeUserUid = nextUid;
  bumpNextNumericId(userDb, "nextUserUid", nextUid);
  bumpNextNumericId(userDb, "nextFriendCode", user.friendCode);
  return user;
}

function deleteUser(userDb, uid) {
  getRequiredUser(userDb, uid);
  delete userDb.users[uid];
  if (String(userDb.activeUserUid || "") === String(uid)) userDb.activeUserUid = "";
}

function deleteUsers(userDb, userUids) {
  const uniqueUids = Array.from(
    new Set((Array.isArray(userUids) ? userUids : []).map(nonEmpty).filter(Boolean))
  );
  if (uniqueUids.length === 0) throw httpError(400, "Select at least one profile to delete.");

  const deletedUserUids = [];
  for (const uid of uniqueUids) {
    if (!userDb.users || !userDb.users[uid]) continue;
    delete userDb.users[uid];
    deletedUserUids.push(uid);
  }
  if (deletedUserUids.length === 0) throw httpError(404, "None of the selected profiles were found.");
  if (deletedUserUids.includes(String(userDb.activeUserUid || ""))) userDb.activeUserUid = "";
  return deletedUserUids;
}

function switchActiveUser(userDb, uid) {
  const user = getRequiredUser(userDb, uid);
  userDb.activeUserUid = String(user.userUid || uid);
  return user;
}

function getRequiredUser(userDb, uid) {
  const user = userDb && userDb.users && userDb.users[uid];
  if (!user) throw httpError(404, `User ${uid} was not found.`);
  return user;
}

function buildSingleUserExport(userDb, uid) {
  const source = getRequiredUser(userDb, uid);
  const exported = deepClone(source);
  const userUid = nonEmpty(exported.userUid) || String(uid);
  exported.userUid = userUid;
  const db = {
    schemaVersion: Number(userDb.schemaVersion || 1),
    nextUserUid: String(userDb.nextUserUid || "1000000001"),
    nextFriendCode: String(userDb.nextFriendCode || "10000001"),
    activeUserUid: userUid,
    users: {
      [userUid]: exported,
    },
  };
  return {
    userUid,
    fileName: `users-${sanitizeFilePart(exported.nickname || userUid)}-${sanitizeFilePart(userUid)}.json`,
    db,
  };
}

function buildEditableUser(user) {
  const projected = {};
  const omittedFields = [];
  for (const [key, value] of Object.entries(user || {})) {
    if (ARCHIVED_PROFILE_FIELDS.includes(key)) {
      omittedFields.push(key);
      continue;
    }
    projected[key] = value;
  }
  return { user: projected, omittedFields };
}

function replaceUserDb(target, incoming) {
  if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) {
    throw httpError(400, "User database must be a JSON object.");
  }
  const next = {
    schemaVersion: Number(incoming.schemaVersion || 1),
    nextUserUid: String(incoming.nextUserUid || "1000000001"),
    nextFriendCode: String(incoming.nextFriendCode || "10000001"),
    activeUserUid: nonEmpty(incoming.activeUserUid),
    users: incoming.users && typeof incoming.users === "object" && !Array.isArray(incoming.users) ? incoming.users : {},
  };

  for (const [key, user] of Object.entries(next.users)) {
    if (!user || typeof user !== "object" || Array.isArray(user)) {
      throw httpError(400, `User entry ${key} must be a JSON object.`);
    }
    user.userUid = nonEmpty(user.userUid) || key;
    if (user.userUid !== key) {
      delete next.users[key];
      if (next.users[user.userUid]) throw httpError(409, `Duplicate user UID ${user.userUid}.`);
      next.users[user.userUid] = user;
    }
    bumpNextNumericId(next, "nextUserUid", user.userUid);
    bumpNextNumericId(next, "nextFriendCode", user.friendCode);
  }

  for (const key of Object.keys(target)) delete target[key];
  Object.assign(target, next);
}

function reloadUserDb(config) {
  let parsed = {};
  if (config.userDbPath && fs.existsSync(config.userDbPath)) {
    parsed = JSON.parse(fs.readFileSync(config.userDbPath, "utf8"));
  }
  applyActiveUserSelection(parsed, config.activeUserPath);
  replaceUserDb(config.userDb, parsed);
  rebuildUserDbIndexes(config.userDb);
}

function rebuildUserDbIndexes(userDb) {
  userDb.schemaVersion = Number(userDb.schemaVersion || 1);
  userDb.nextUserUid = String(userDb.nextUserUid || "1000000001");
  userDb.nextFriendCode = String(userDb.nextFriendCode || "10000001");
  userDb.activeUserUid = nonEmpty(userDb.activeUserUid);
  userDb.users = userDb.users && typeof userDb.users === "object" && !Array.isArray(userDb.users) ? userDb.users : {};
  userDb.usersBySteamAccountId = {};
  userDb.accessTokens = {};
  userDb.reconnectKeys = {};

  for (const [key, user] of Object.entries(userDb.users)) {
    if (!user || typeof user !== "object") continue;
    user.userUid = nonEmpty(user.userUid) || key;
    if (user.userUid !== key) {
      delete userDb.users[key];
      userDb.users[user.userUid] = user;
    }
    for (const loginKey of [user.steamAccountId, user.steamLoginKey]) {
      if (loginKey) userDb.usersBySteamAccountId[String(loginKey)] = user.userUid;
    }
    if (user.accessToken) userDb.accessTokens[String(user.accessToken)] = user.userUid;
    if (user.reconnectKey) userDb.reconnectKeys[String(user.reconnectKey)] = user.userUid;
    bumpNextNumericId(userDb, "nextUserUid", user.userUid);
    bumpNextNumericId(userDb, "nextFriendCode", user.friendCode);
  }
  if (userDb.activeUserUid && !userDb.users[userDb.activeUserUid]) userDb.activeUserUid = "";
}

function buildUserSummaries(userDb) {
  return Object.values((userDb && userDb.users) || {})
    .filter((user) => user && typeof user === "object")
    .map((user) => buildUserSummary(userDb, user))
    .sort((a, b) => {
      const newest = Date.parse(b.lastLoginAt || b.lastJoinAt || b.createdAt || "") - Date.parse(a.lastLoginAt || a.lastJoinAt || a.createdAt || "");
      if (newest) return newest;
      return a.userUid.localeCompare(b.userUid, undefined, { numeric: true });
    });
}

function buildUserSummary(userDb, user) {
  return {
    userUid: String(user && user.userUid || ""),
    isActive: String(user && user.userUid || "") === String(userDb && userDb.activeUserUid || ""),
    friendCode: String(user && user.friendCode || ""),
    nickname: String(user && user.nickname || ""),
    level: Number(user && user.level || 0),
    authLevel: Number(user && user.authLevel || 0),
    createdAt: String(user && user.createdAt || ""),
    lastLoginAt: String(user && user.lastLoginAt || ""),
    lastJoinAt: String(user && user.lastJoinAt || ""),
    steamStableId: String(user && user.steamStableId || ""),
    deviceUid: String(user && user.deviceUid || ""),
    importedOfficialProfile: Boolean(user && (user.importedOfficialProfile || user.officialImport)),
    officialUserUid: String(user && user.officialImport && user.officialImport.officialUserUid || ""),
    accessTokenPreview: previewSecret(user && user.accessToken),
    reconnectKeyPreview: previewSecret(user && user.reconnectKey),
    units: countObject(user && user.army && user.army.units),
    ships: countObject(user && user.army && user.army.ships),
    operators: countObject(user && user.army && user.army.operators),
    equips: countObject(user && user.inventory && user.inventory.equips),
    miscItems: countObject(user && user.inventory && user.inventory.misc),
    stages: countObject(user && user.stagePlayData),
    missions: countObject(user && user.completedMissions),
  };
}

function buildHealth(config) {
  return {
    ok: true,
    basePath: config.basePath,
    users: buildUserSummaries(config.userDb),
    meta: buildDbMeta(config.userDb, config.userDbPath),
  };
}

function buildDbMeta(userDb, userDbPath) {
  let sizeBytes = 0;
  let modifiedAt = "";
  try {
    const stat = userDbPath && fs.existsSync(userDbPath) ? fs.statSync(userDbPath) : null;
    if (stat) {
      sizeBytes = stat.size;
      modifiedAt = stat.mtime.toISOString();
    }
  } catch (_) {
    sizeBytes = 0;
    modifiedAt = "";
  }
  return {
    userDbPath,
    schemaVersion: Number(userDb && userDb.schemaVersion || 1),
    nextUserUid: String(userDb && userDb.nextUserUid || ""),
    nextFriendCode: String(userDb && userDb.nextFriendCode || ""),
    activeUserUid: String(userDb && userDb.activeUserUid || ""),
    userCount: Object.keys(userDb && userDb.users || {}).length,
    sizeBytes,
    modifiedAt,
  };
}

function persist(config, reason) {
  createBackup(config, reason);
  if (typeof config.saveUserDb !== "function") throw httpError(500, "User database save function is unavailable.");
  config.saveUserDb();
  writeActiveUserSelection(config.activeUserPath, config.userDb.activeUserUid);
  if (typeof config.invalidateJoinLobbyAckPayloadCache === "function") {
    config.invalidateJoinLobbyAckPayloadCache(`user-manager:${reason || "edit"}`);
  }
}

function persistActiveSelection(config, reason) {
  if (!writeActiveUserSelection(config.activeUserPath, config.userDb.activeUserUid)) {
    if (typeof config.saveUserDb !== "function") throw httpError(500, "User database save function is unavailable.");
    config.saveUserDb();
  }
  if (typeof config.invalidateJoinLobbyAckPayloadCache === "function") {
    config.invalidateJoinLobbyAckPayloadCache(`user-manager:${reason || "switch-user"}`);
  }
}

function createBackup(config, reason) {
  if (!config.userDbPath || !fs.existsSync(config.userDbPath)) return;
  try {
    const backupDir = path.join(path.dirname(config.userDbPath), "users.backups");
    fs.mkdirSync(backupDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const name = `users-${stamp}-${sanitizeFilePart(reason || "edit")}.json`;
    fs.copyFileSync(config.userDbPath, path.join(backupDir, name));
    pruneBackups(backupDir, config.maxBackups);
  } catch (err) {
    console.log(`[user-manager] backup failed: ${err.message}`);
  }
}

function pruneBackups(backupDir, maxBackups) {
  const limit = Math.max(1, Number(maxBackups || DEFAULT_MAX_BACKUPS));
  const backups = fs
    .readdirSync(backupDir)
    .filter((name) => /^users-.+\.json$/.test(name))
    .map((name) => ({ name, fullPath: path.join(backupDir, name), mtime: fs.statSync(path.join(backupDir, name)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);
  for (const backup of backups.slice(limit)) {
    fs.unlinkSync(backup.fullPath);
  }
}

function allocateNumericId(db, field, fallback, exists) {
  let current = safeBigInt(db[field], fallback);
  while (exists(current)) current += 1n;
  db[field] = String(current + 1n);
  return String(current);
}

function bumpNextNumericId(db, field, value) {
  if (!value || !/^\d+$/.test(String(value))) return;
  const current = safeBigInt(db[field], field === "nextFriendCode" ? "10000001" : "1000000001");
  const next = BigInt(String(value)) + 1n;
  if (next > current) db[field] = String(next);
}

function safeBigInt(value, fallback) {
  try {
    return BigInt(String(value || fallback));
  } catch (_) {
    return BigInt(fallback);
  }
}

function countObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? Object.keys(value).length : 0;
}

function previewSecret(value) {
  const text = String(value || "");
  if (!text) return "";
  if (text.length <= 10) return text;
  return `${text.slice(0, 6)}...${text.slice(-4)}`;
}

function nonEmpty(value) {
  const text = value == null ? "" : String(value).trim();
  return text;
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value, (_key, item) => (typeof item === "bigint" ? item.toString() : item)));
}

function retargetUnitOwnership(profile, userUid) {
  const army = profile && profile.army && typeof profile.army === "object" ? profile.army : null;
  if (!army) return;
  for (const bucket of ["units", "ships", "trophies"]) {
    const units = army[bucket] && typeof army[bucket] === "object" && !Array.isArray(army[bucket]) ? army[bucket] : {};
    for (const unit of Object.values(units)) {
      if (unit && typeof unit === "object") unit.userUid = userUid;
    }
  }
}

function normalizeBasePath(value) {
  const text = String(value || "/user-manager").trim() || "/user-manager";
  const prefixed = text.startsWith("/") ? text : `/${text}`;
  return prefixed.replace(/\/+$/, "") || "/user-manager";
}

function matchesBasePath(pathname, basePath) {
  return pathname === basePath || pathname.startsWith(`${basePath}/`);
}

function isLoopback(remoteAddress) {
  const remote = String(remoteAddress || "");
  return (
    remote === "::1" ||
    remote === "127.0.0.1" ||
    remote === "::ffff:127.0.0.1" ||
    /^127\./.test(remote) ||
    /^::ffff:127\./.test(remote)
  );
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function sanitizeFilePart(value) {
  return String(value || "edit").replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "edit";
}

function httpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function readJsonBody(req, maxBodyBytes, options = {}) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBodyBytes) {
        reject(httpError(413, "Request body is too large."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      const text = Buffer.concat(chunks).toString("utf8").trim();
      if (!text && options.allowEmpty) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(text || "null"));
      } catch (err) {
        reject(httpError(400, `Invalid JSON: ${err.message}`));
      }
    });
    req.on("error", (err) => reject(httpError(400, err.message)));
  });
}

function sendHtml(res, html) {
  res.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(html);
}

function sendJson(res, statusCode, value) {
  const headers = {
    "Access-Control-Allow-Origin": "null",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
  };
  if (statusCode === 204 || value == null) {
    res.writeHead(statusCode, headers);
    res.end();
    return;
  }
  res.writeHead(statusCode, headers);
  res.end(`${JSON.stringify(value, (_key, item) => (typeof item === "bigint" ? item.toString() : item))}\n`);
}

module.exports = {
  buildUserManagerHtml,
  createUserManager,
  rebuildUserDbIndexes,
};
