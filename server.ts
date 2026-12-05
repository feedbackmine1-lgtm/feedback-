import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE_PATH = path.join(__dirname, 'registered-users-db.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
try {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
} catch {
  // Ignore mkdir error
}

export interface ServerRegisteredUser {
  uid: string;
  displayName: string;
  handle: string;
  avatarUrl: string;
  coverUrl?: string;
  bio: string;
  moodStatus: string;
  themeColor?: string;
  appThemeId?: 'burgundy' | 'royal_blue' | 'modern_green' | 'elegant_purple';
  karmaPoints?: number;
  college?: string;
  relationshipStatus?: string;
  birthDate?: string;
  city?: string;
  hometown?: string;
  work?: string;
  visibility: 'public' | 'private';
  loginMethod?: 'phone' | 'gmail';
  identifier?: string;
  password?: string;
  hideLastSeen?: boolean;
  createdAtIso?: string;
  updatedAtMs: number;
}

export interface ServerFriendRelation {
  id: string;
  fromUid: string;
  fromName: string;
  fromHandle: string;
  fromAvatar: string;
  fromBio: string;
  toUid: string;
  toName?: string;
  toHandle?: string;
  toAvatar?: string;
  status: 'pending' | 'accepted' | 'friends' | 'rejected';
  createdAtMs?: number;
  updatedAtMs: number;
}

export interface ServerAttachedMusic {
  url: string;
  title: string;
  artist: string;
  source: 'mobile' | 'internet';
  artworkUrl?: string;
}

export interface ServerPostItem {
  id: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  authorAvatar: string;
  content: string;
  mediaUrl: string;
  mediaUrls?: string[];
  mediaType?: '' | 'image' | 'video';
  postType: 'standard' | 'poll' | 'capsule' | 'voice';
  vibeTag: string;
  pollQuestion?: string;
  pollOption1?: string;
  pollOption2?: string;
  pollVotes1: number;
  pollVotes2: number;
  capsuleUnlockDate?: string;
  audioDurationSec?: number;
  likesCount: number;
  fireCount: number;
  mindblownCount: number;
  reactionCounts?: Record<string, number>;
  commentsCount: number;
  sharesCount?: number;
  edited?: boolean;
  visibility: 'public' | 'followers';
  status?: 'active' | 'pending' | 'archived';
  pageId?: string;
  groupId?: string;
  groupName?: string;
  sharedOriginalPostId?: string;
  sharedOriginalAuthorId?: string;
  sharedOriginalAuthorName?: string;
  sharedOriginalAuthorHandle?: string;
  sharedOriginalAuthorAvatar?: string;
  sharedOriginalContent?: string;
  sharedOriginalMediaUrl?: string;
  shareUserCaption?: string;
  createdAtMs: number;
  updatedAtMs?: number;
  attachedMusic?: ServerAttachedMusic;
  watchKind?: 'long_video' | 'movie' | 'series';
  watchTitle?: string;
  watchGenre?: string;
  watchSeason?: number;
  watchEpisode?: number;
  watchDurationSec?: number;
  watchPosterUrl?: string;
  watchChannelId?: string;
  watchChannelName?: string;
  watchChannelAvatar?: string;
}

export interface ServerCommentItem {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  parentCommentId?: string;
  replyToAuthorName?: string;
  mediaUrl?: string;
  likesCount?: number;
  edited?: boolean;
  createdAtMs: number;
  updatedAtMs?: number;
}

export interface ServerWatchChannel {
  id: string;
  ownerUid: string;
  name: string;
  avatarUrl: string;
  description?: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ServerPlayConsoleConfig {
  packageName: string;
  sha256Fingerprints: string[];
  contactEmail: string;
  playStoreUrl?: string;
  updatedAtMs: number;
}

export interface ServerAccountDeletionRequest {
  id: string;
  identifier: string;
  reason?: string;
  createdAtMs: number;
}

export interface ServerChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  recipientId: string;
  conversationId: string;
  text: string;
  mediaUrl?: string;
  mediaType?: '' | 'image' | 'video' | 'file' | 'audio';
  fileName?: string;
  fileSize?: number;
  audioUrl?: string;
  audioDurationSec?: number;
  replyToId?: string;
  replyToText?: string;
  replyToSenderName?: string;
  edited?: boolean;
  deletedForEveryone?: boolean;
  status: 'sent' | 'delivered' | 'read';
  visibility: 'private' | 'public';
  createdAtMs: number;
  updatedAtMs: number;
  deliveredAtMs?: number;
  readAtMs?: number;
}

export interface ServerConversationTyping {
  id: string;
  participant1: string;
  participant2: string;
  typingUid: string;
  typingUntilMs: number;
  updatedAtMs: number;
}

export interface ServerPostReactionEntry {
  reactionType: string;
  userName?: string;
  userHandle?: string;
  userAvatar?: string;
  updatedAtMs?: number;
}

export interface ServerCommentLikeEntry {
  reactionType: string;
  userName?: string;
  userAvatar?: string;
  updatedAtMs?: number;
}

interface PersistedDirectoryData {
  users: ServerRegisteredUser[];
  friendRelations: ServerFriendRelation[];
  posts: ServerPostItem[];
  comments?: Record<string, ServerCommentItem[]>;
  postReactions?: Record<string, Record<string, string | ServerPostReactionEntry>>;
  commentLikes?: Record<string, Record<string, ServerCommentLikeEntry>>;
  bookmarks?: Record<string, string[]>;
  watchChannels?: ServerWatchChannel[];
  playConsoleConfig?: ServerPlayConsoleConfig;
  deletionRequests?: ServerAccountDeletionRequest[];
  messages?: ServerChatMessage[];
  conversations?: ServerConversationTyping[];
}

const DEFAULT_STARTER_POSTS: ServerPostItem[] = [];

const SYSTEM_FAKE_HANDLES = new Set([
  'tamer_zaky',
  'mk_group',
  'asa7be',
  'farfoush',
  'official_feedback_mk',
  'feedback_official',
  'nabd_user',
  'local_mobile_user',
  'nour_vibes',
  'nora_vibes',
  'omar_tech',
  'salma_reels',
  'karim_music',
  'mariam_edu',
  'layla_art',
  'omar_dev',
  'tariq_studio',
  'sara_edu',
  'khalid_live',
  'official_feedback_page',
  'feedback',
  'user_creator_nour',
  'user_creator_salma',
  'user_creator_karim',
  'user_creator_omar',
  'user_creator_mariam',
  'creator_omar',
  'creator_layla',
  'creator_nour',
  'creator_tariq',
  'creator_sara',
]);

const SYSTEM_FAKE_NAMES = new Set([
  'Tamer Zaky',
  'Asa7be Sarcasm',
  'المذيع الفرفوش',
  'feedback · MK GROUP',
  'MK GROUP Official',
  'MK GROUP Store',
  'الصفحة الرسمية · feedback (MK GROUP)',
  'مستخدم نبض',
  'م. عمر خالد',
  'نور الدين',
  'سلمى طارق',
  'كريم عادل',
  'د. مريم حسن',
  'ليلى المنصور',
  'عمر الفاروق',
  'نور الهدى',
  'طارق السعيد',
  'سارة العتيبي',
  'خالد الدوسري',
  'feedback',
  'feedback Official',
  'الصفحة الرسمية · feedback',
]);

function normalizeHandle(raw?: string): string {
  return (raw || '')
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_]/g, '');
}

function isSystemFakeUser(u: Partial<ServerRegisteredUser>): boolean {
  if (!u || (!u.displayName && !u.handle)) return true;
  const uid = (u.uid || '').trim();
  const handle = normalizeHandle(u.handle);
  const name = (u.displayName || '').trim();
  if (!uid || uid === 'local_mobile_user') return true;
  if (
    uid.startsWith('searched_user_') ||
    uid.startsWith('initial_') ||
    uid.startsWith('req_') ||
    uid.startsWith('suggestion_') ||
    uid.startsWith('creator_') ||
    uid.startsWith('user_creator_') ||
    uid.startsWith('official_') ||
    uid.startsWith('starter_') ||
    uid.startsWith('mkt_starter_')
  ) {
    return true;
  }
  if (SYSTEM_FAKE_HANDLES.has(uid) || SYSTEM_FAKE_HANDLES.has(handle)) return true;
  if (SYSTEM_FAKE_NAMES.has(name)) return true;
  return false;
}

function isSystemFakePost(p: Partial<ServerPostItem>): boolean {
  if (!p) return true;
  const id = (p.id || '').trim();
  const authorId = (p.authorId || '').trim();
  const authorHandle = normalizeHandle(p.authorHandle);
  const authorName = (p.authorName || '').trim();

  if (
    id.startsWith('initial_') ||
    id.startsWith('official_') ||
    id.startsWith('post_starter_') ||
    id.startsWith('starter_')
  ) {
    return true;
  }
  if (
    authorId.startsWith('creator_') ||
    authorId.startsWith('user_creator_') ||
    authorId.startsWith('official_')
  ) {
    return true;
  }
  if (SYSTEM_FAKE_HANDLES.has(authorId) || SYSTEM_FAKE_HANDLES.has(authorHandle)) return true;
  if (SYSTEM_FAKE_NAMES.has(authorName)) return true;
  return false;
}

function loadDatabase(): PersistedDirectoryData {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const raw = fs.readFileSync(DB_FILE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedDirectoryData>;
      const users = Array.isArray(parsed.users)
        ? parsed.users.filter((u) => !isSystemFakeUser(u))
        : [];
      const friendRelations = Array.isArray(parsed.friendRelations)
        ? parsed.friendRelations
        : [];
      const posts = Array.isArray(parsed.posts)
        ? parsed.posts.filter((p) => !isSystemFakePost(p))
        : [];
      const watchChannels = Array.isArray(parsed.watchChannels)
        ? parsed.watchChannels.filter((c) => c && c.id && c.ownerUid && c.name)
        : [];
      const playConsoleConfig =
        parsed.playConsoleConfig && typeof parsed.playConsoleConfig === 'object'
          ? parsed.playConsoleConfig
          : undefined;
      const deletionRequests = Array.isArray(parsed.deletionRequests)
        ? parsed.deletionRequests
        : [];
      const messages = Array.isArray(parsed.messages)
        ? parsed.messages.filter((m) => m && m.id && m.senderId)
        : [];
      const conversations = Array.isArray(parsed.conversations)
        ? parsed.conversations.filter((c) => c && c.id && c.participant1 && c.participant2)
        : [];
      const comments =
        parsed.comments && typeof parsed.comments === 'object' && !Array.isArray(parsed.comments)
          ? parsed.comments
          : {};
      const postReactions =
        parsed.postReactions &&
        typeof parsed.postReactions === 'object' &&
        !Array.isArray(parsed.postReactions)
          ? parsed.postReactions
          : {};
      const commentLikes =
        parsed.commentLikes &&
        typeof parsed.commentLikes === 'object' &&
        !Array.isArray(parsed.commentLikes)
          ? parsed.commentLikes
          : {};
      const bookmarks =
        parsed.bookmarks && typeof parsed.bookmarks === 'object' && !Array.isArray(parsed.bookmarks)
          ? parsed.bookmarks
          : {};
      return {
        users,
        friendRelations,
        posts,
        comments,
        postReactions,
        commentLikes,
        bookmarks,
        watchChannels,
        playConsoleConfig,
        deletionRequests,
        messages,
        conversations,
      };
    }
  } catch {
    // Ignore read errors and return default structure
  }
  return {
    users: [],
    friendRelations: [],
    posts: [],
    comments: {},
    postReactions: {},
    commentLikes: {},
    bookmarks: {},
    watchChannels: [],
    deletionRequests: [],
    messages: [],
    conversations: [],
  };
}

function saveDatabase(data: PersistedDirectoryData): void {
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch {
    // Ignore write error if read-only fs
  }
}

function sanitizePublicUser(u: ServerRegisteredUser): Omit<ServerRegisteredUser, 'password'> {
  const { password: _removed, ...rest } = u;
  return rest;
}

function buildFriendRelationsByUser(
  relations: ServerFriendRelation[]
): Record<string, Record<string, 'friends' | 'sent' | 'pending'>> {
  const map: Record<string, Record<string, 'friends' | 'sent' | 'pending'>> = {};
  const ensureBucket = (uid: string) => {
    if (!map[uid]) map[uid] = {};
    return map[uid];
  };
  for (const rel of relations) {
    if (!rel || !rel.fromUid || !rel.toUid || rel.fromUid === rel.toUid) continue;
    if (rel.status === 'rejected') continue;
    if (rel.status === 'friends' || rel.status === 'accepted') {
      ensureBucket(rel.fromUid)[rel.toUid] = 'friends';
      ensureBucket(rel.toUid)[rel.fromUid] = 'friends';
    } else if (rel.status === 'pending') {
      ensureBucket(rel.fromUid)[rel.toUid] = 'sent';
      ensureBucket(rel.toUid)[rel.fromUid] = 'pending';
    }
  }
  return map;
}

function upsertUsersIntoDb(incomingList: Partial<ServerRegisteredUser>[]): ServerRegisteredUser[] {
  const dbData = loadDatabase();
  const byKey = new Map<string, ServerRegisteredUser>();

  dbData.users.forEach((existing) => {
    if (isSystemFakeUser(existing)) return;
    const key = normalizeHandle(existing.handle) || existing.uid;
    if (key) byKey.set(key, existing);
  });

  incomingList.forEach((raw) => {
    if (!raw || isSystemFakeUser(raw)) return;
    const cleanUid = String(raw.uid || '').trim();
    const cleanName = String(raw.displayName || '').trim();
    const cleanHandle = normalizeHandle(raw.handle || cleanUid);
    if (!cleanUid || !cleanName || !cleanHandle) return;

    const key = cleanHandle || cleanUid;
    // Also check if this UID already exists under an older handle
    for (const [existingKey, val] of byKey.entries()) {
      if (val.uid === cleanUid && existingKey !== key) {
        byKey.delete(existingKey);
      }
    }

    const prev = byKey.get(key);
    const merged: ServerRegisteredUser = {
      uid: cleanUid,
      displayName: cleanName,
      handle: cleanHandle,
      avatarUrl:
        raw.avatarUrl ||
        prev?.avatarUrl ||
        '/src/assets/images/avatar_creator_portrait_1793270669063.jpg',
      coverUrl: raw.coverUrl !== undefined ? raw.coverUrl : prev?.coverUrl || '',
      bio:
        raw.bio ||
        prev?.bio ||
        'عضو مسجل في تطبيق feedback الاجتماعي · MK GROUP',
      moodStatus: raw.moodStatus || prev?.moodStatus || 'متصل الآن 🟢',
      themeColor: raw.themeColor || prev?.themeColor || '#1877F2',
      ...(raw.appThemeId &&
      ['burgundy', 'royal_blue', 'modern_green', 'elegant_purple'].includes(raw.appThemeId)
        ? { appThemeId: raw.appThemeId }
        : prev?.appThemeId
        ? { appThemeId: prev.appThemeId }
        : {}),
      karmaPoints:
        typeof raw.karmaPoints === 'number'
          ? raw.karmaPoints
          : prev?.karmaPoints || 185,
      college: raw.college !== undefined ? raw.college : prev?.college || '',
      relationshipStatus:
        raw.relationshipStatus !== undefined
          ? raw.relationshipStatus
          : prev?.relationshipStatus || '',
      birthDate: raw.birthDate !== undefined ? raw.birthDate : prev?.birthDate || '',
      city: raw.city !== undefined ? raw.city : prev?.city || 'القاهرة',
      hometown: raw.hometown !== undefined ? raw.hometown : prev?.hometown || 'القاهرة',
      work: raw.work !== undefined ? raw.work : prev?.work || '',
      visibility: 'public',
      loginMethod: raw.loginMethod || prev?.loginMethod || 'phone',
      identifier: raw.identifier || prev?.identifier || '',
      password: raw.password || prev?.password || '',
      hideLastSeen:
        typeof raw.hideLastSeen === 'boolean'
          ? raw.hideLastSeen
          : prev?.hideLastSeen || false,
      createdAtIso: raw.createdAtIso || prev?.createdAtIso || new Date().toISOString(),
      updatedAtMs: Date.now(),
    };

    byKey.set(key, merged);
  });

  const updatedUsers = Array.from(byKey.values()).sort(
    (a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0)
  );
  dbData.users = updatedUsers;
  saveDatabase(dbData);
  return updatedUsers;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use('/uploads', express.static(UPLOADS_DIR));

  app.post('/api/watch/upload-media', (req, res) => {
    const rawExt = String(req.query.ext || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    const allowedExts = new Set(['mp4', 'webm', 'mov', 'm4v', 'mkv', 'jpg', 'jpeg', 'png', 'webp']);
    let ext = allowedExts.has(rawExt) ? rawExt : '';
    if (!ext) {
      if (contentType.includes('webm')) ext = 'webm';
      else if (contentType.includes('quicktime')) ext = 'mov';
      else if (contentType.includes('png')) ext = 'png';
      else if (contentType.includes('webp')) ext = 'webp';
      else if (contentType.includes('jpeg') || contentType.includes('jpg')) ext = 'jpg';
      else ext = 'mp4';
    }

    const fileName = `watch_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const filePath = path.join(UPLOADS_DIR, fileName);
    const maxBytes = 500 * 1024 * 1024; // 500MB cap
    let receivedBytes = 0;
    let aborted = false;

    const writeStream = fs.createWriteStream(filePath);

    req.on('data', (chunk: Buffer) => {
      if (aborted) return;
      receivedBytes += chunk.length;
      if (receivedBytes > maxBytes) {
        aborted = true;
        writeStream.destroy();
        try {
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        } catch {
          // Ignore cleanup error
        }
        if (!res.headersSent) {
          res.status(413).json({ ok: false, error: 'FILE_TOO_LARGE' });
        }
      }
    });

    req.on('error', () => {
      aborted = true;
      writeStream.destroy();
      try {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } catch {
        // Ignore cleanup error
      }
      if (!res.headersSent) {
        res.status(500).json({ ok: false, error: 'UPLOAD_FAILED' });
      }
    });

    writeStream.on('error', () => {
      aborted = true;
      try {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } catch {
        // Ignore cleanup error
      }
      if (!res.headersSent) {
        res.status(500).json({ ok: false, error: 'WRITE_FAILED' });
      }
    });

    writeStream.on('finish', () => {
      if (aborted || res.headersSent) return;
      res.json({ ok: true, url: `/uploads/${fileName}`, size: receivedBytes });
    });

    req.pipe(writeStream);
  });

  // Upload chat attachments (images, videos, voice notes, documents) directly to /uploads
  app.post('/api/chat/upload-media', (req, res) => {
    const rawExt = String(req.query.ext || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const rawName = String(req.query.name || '').slice(0, 160);
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    const allowedExts = new Set([
      'jpg', 'jpeg', 'png', 'webp', 'gif',
      'mp4', 'webm', 'mov', 'm4v', 'mkv',
      'mp3', 'wav', 'ogg', 'm4a', 'aac',
      'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'zip', 'rar'
    ]);
    let ext = allowedExts.has(rawExt) ? rawExt : '';
    if (!ext) {
      if (contentType.includes('png')) ext = 'png';
      else if (contentType.includes('webp')) ext = 'webp';
      else if (contentType.includes('gif')) ext = 'gif';
      else if (contentType.includes('jpeg') || contentType.includes('jpg')) ext = 'jpg';
      else if (contentType.includes('audio/webm')) ext = 'webm';
      else if (contentType.includes('audio/ogg')) ext = 'ogg';
      else if (contentType.includes('audio/mpeg') || contentType.includes('audio/mp3')) ext = 'mp3';
      else if (contentType.includes('audio/mp4') || contentType.includes('audio/m4a')) ext = 'm4a';
      else if (contentType.includes('audio/wav')) ext = 'wav';
      else if (contentType.includes('video/webm')) ext = 'webm';
      else if (contentType.includes('video/quicktime')) ext = 'mov';
      else if (contentType.includes('video/')) ext = 'mp4';
      else if (contentType.includes('pdf')) ext = 'pdf';
      else if (contentType.includes('zip')) ext = 'zip';
      else if (contentType.includes('text/plain')) ext = 'txt';
      else ext = 'bin';
    }

    const mediaType: ServerChatMessage['mediaType'] =
      ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)
        ? 'image'
        : ['mp4', 'mov', 'm4v', 'mkv'].includes(ext) || contentType.startsWith('video/')
        ? 'video'
        : ['mp3', 'wav', 'ogg', 'm4a', 'aac'].includes(ext) || contentType.startsWith('audio/')
        ? 'audio'
        : 'file';

    const fileName = `chat_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const filePath = path.join(UPLOADS_DIR, fileName);
    const maxBytes = 80 * 1024 * 1024; // 80MB cap
    let receivedBytes = 0;
    let aborted = false;

    const writeStream = fs.createWriteStream(filePath);

    req.on('data', (chunk: Buffer) => {
      if (aborted) return;
      receivedBytes += chunk.length;
      if (receivedBytes > maxBytes) {
        aborted = true;
        writeStream.destroy();
        try {
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        } catch {
          // Ignore cleanup
        }
        if (!res.headersSent) {
          res.status(413).json({ ok: false, error: 'FILE_TOO_LARGE' });
        }
      }
    });

    req.on('error', () => {
      aborted = true;
      writeStream.destroy();
      try {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } catch {
        // Ignore cleanup
      }
      if (!res.headersSent) {
        res.status(500).json({ ok: false, error: 'UPLOAD_FAILED' });
      }
    });

    writeStream.on('error', () => {
      aborted = true;
      try {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } catch {
        // Ignore cleanup
      }
      if (!res.headersSent) {
        res.status(500).json({ ok: false, error: 'WRITE_FAILED' });
      }
    });

    writeStream.on('finish', () => {
      if (aborted || res.headersSent) return;
      res.json({
        ok: true,
        url: `/uploads/${fileName}`,
        mediaType,
        fileName: rawName || fileName,
        size: receivedBytes,
      });
    });

    req.pipe(writeStream);
  });

  app.use(express.json({ limit: '50mb' }));

  // 1. Get all registered users & shared posts in the app
  app.get('/api/users', (_req, res) => {
    const dbData = loadDatabase();
    res.json({
      users: dbData.users.map(sanitizePublicUser),
      friendRelations: buildFriendRelationsByUser(dbData.friendRelations),
      friendRequestsList: dbData.friendRelations,
      posts: dbData.posts,
    });
  });

  // 1a. Upload feed post photos & videos directly to /uploads
  app.post('/api/posts/upload-media', (req, res) => {
    const rawExt = String(req.query.ext || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    const allowedExts = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'mp4', 'webm', 'mov', 'm4v', 'mkv']);
    let ext = allowedExts.has(rawExt) ? rawExt : '';
    if (!ext) {
      if (contentType.includes('png')) ext = 'png';
      else if (contentType.includes('webp')) ext = 'webp';
      else if (contentType.includes('gif')) ext = 'gif';
      else if (contentType.includes('jpeg') || contentType.includes('jpg')) ext = 'jpg';
      else if (contentType.includes('video/webm')) ext = 'webm';
      else if (contentType.includes('video/quicktime')) ext = 'mov';
      else if (contentType.includes('video/')) ext = 'mp4';
      else ext = 'jpg';
    }
    const mediaType: 'image' | 'video' = ['mp4', 'webm', 'mov', 'm4v', 'mkv'].includes(ext) || contentType.startsWith('video/') ? 'video' : 'image';
    const fileName = `post_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const filePath = path.join(UPLOADS_DIR, fileName);
    const maxBytes = 80 * 1024 * 1024;
    let receivedBytes = 0;
    let aborted = false;

    const writeStream = fs.createWriteStream(filePath);
    req.on('data', (chunk: Buffer) => {
      if (aborted) return;
      receivedBytes += chunk.length;
      if (receivedBytes > maxBytes) {
        aborted = true;
        writeStream.destroy();
        try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch {}
        if (!res.headersSent) res.status(413).json({ ok: false, error: 'FILE_TOO_LARGE' });
      }
    });
    req.on('error', () => {
      aborted = true;
      writeStream.destroy();
      try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch {}
      if (!res.headersSent) res.status(500).json({ ok: false, error: 'UPLOAD_FAILED' });
    });
    writeStream.on('error', () => {
      aborted = true;
      try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch {}
      if (!res.headersSent) res.status(500).json({ ok: false, error: 'WRITE_FAILED' });
    });
    writeStream.on('finish', () => {
      if (aborted || res.headersSent) return;
      res.json({ ok: true, url: `/uploads/${fileName}`, mediaType, size: receivedBytes });
    });
    req.pipe(writeStream);
  });

  const extractReactionType = (entry: string | ServerPostReactionEntry | undefined): string => {
    if (!entry) return '';
    if (typeof entry === 'string') return entry;
    return String(entry.reactionType || '');
  };

  const buildPostReactorsList = (dbData: PersistedDirectoryData, postId: string) => {
    const rawMap = (dbData.postReactions && dbData.postReactions[postId]) || {};
    const usersByUid = new Map<string, ServerRegisteredUser>();
    dbData.users.forEach((u) => {
      if (u && u.uid) usersByUid.set(u.uid, u);
    });
    return Object.entries(rawMap)
      .map(([reactorUid, rawEntry]) => {
        const reactionType = extractReactionType(rawEntry);
        if (!reactionType) return null;
        const entryObj = typeof rawEntry === 'object' && rawEntry ? rawEntry : undefined;
        const matchedUser = usersByUid.get(reactorUid);
        return {
          uid: reactorUid,
          reactionType,
          displayName: String(entryObj?.userName || matchedUser?.displayName || 'مستخدم feedback'),
          handle: String(entryObj?.userHandle || matchedUser?.handle || 'feedback_user'),
          avatarUrl: String(
            entryObj?.userAvatar ||
              matchedUser?.avatarUrl ||
              '/src/assets/images/avatar_creator_portrait_1793270669063.jpg'
          ),
          updatedAtMs: entryObj?.updatedAtMs || 0,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
  };

  const buildCommentLikesSummary = (dbData: PersistedDirectoryData, activeUid: string) => {
    const rawLikes = dbData.commentLikes || {};
    const summary: Record<string, { count: number; myReaction: string | null; likerUids: string[] }> = {};
    Object.entries(rawLikes).forEach(([cid, usersMap]) => {
      if (!usersMap || typeof usersMap !== 'object') return;
      const likerUids = Object.keys(usersMap).filter((k) => Boolean(usersMap[k]));
      const myEntry = activeUid ? usersMap[activeUid] : undefined;
      summary[cid] = {
        count: likerUids.length,
        myReaction: myEntry ? String(myEntry.reactionType || 'like') : null,
        likerUids,
      };
    });
    return summary;
  };

  // 1b. Get all shared posts, user reactions, post reactors, bookmarks & comment snapshots
  app.get('/api/posts', (req, res) => {
    const uid = String(req.query.uid || '').trim();
    const dbData = loadDatabase();
    const myReactions: Record<string, string> = {};
    const postReactorsByPost: Record<string, ReturnType<typeof buildPostReactorsList>> = {};
    if (dbData.postReactions) {
      Object.entries(dbData.postReactions).forEach(([postId, reactors]) => {
        if (!reactors || typeof reactors !== 'object') return;
        const list = buildPostReactorsList(dbData, postId);
        if (list.length > 0) {
          postReactorsByPost[postId] = list;
        }
        if (uid && reactors[uid]) {
          const rType = extractReactionType(reactors[uid]);
          if (rType) myReactions[postId] = rType;
        }
      });
    }
    const myBookmarkList = uid && dbData.bookmarks && Array.isArray(dbData.bookmarks[uid])
      ? dbData.bookmarks[uid]
      : [];
    const myBookmarksMap: Record<string, boolean> = {};
    myBookmarkList.forEach((pid) => {
      if (pid) myBookmarksMap[pid] = true;
    });
    const commentLikesSummary = buildCommentLikesSummary(dbData, uid);
    res.json({
      ok: true,
      posts: dbData.posts,
      myReactions,
      postReactorsByPost,
      bookmarks: myBookmarksMap,
      commentsByPost: dbData.comments || {},
      commentLikes: commentLikesSummary,
    });
  });

  // 1c. Create or sync posts (supports text, photos, multi-image, videos, reels, reposts, and attached music/sounds)
  app.post('/api/posts/sync', (req, res) => {
    const body = req.body || {};
    const incoming: Partial<ServerPostItem>[] = [];
    if (Array.isArray(body.posts)) {
      incoming.push(...body.posts);
    }
    if (body.post && typeof body.post === 'object') {
      incoming.push(body.post);
    }

    const dbData = loadDatabase();
    const byId = new Map<string, ServerPostItem>();
    dbData.posts.forEach((p) => {
      if (p && p.id) byId.set(p.id, p);
    });

    incoming.forEach((raw) => {
      if (!raw || !raw.id) return;
      const existing = byId.get(raw.id);
      const mergedMediaUrls = Array.isArray(raw.mediaUrls)
        ? raw.mediaUrls.filter((u): u is string => typeof u === 'string' && u.length > 0).slice(0, 8)
        : existing?.mediaUrls;
      const merged: ServerPostItem = {
        id: String(raw.id),
        authorId: String(raw.authorId || existing?.authorId || 'local_mobile_user'),
        authorName: String(raw.authorName || existing?.authorName || 'مستخدم feedback'),
        authorHandle: String(raw.authorHandle || existing?.authorHandle || 'feedback_user'),
        authorAvatar: String(
          raw.authorAvatar ||
            existing?.authorAvatar ||
            '/src/assets/images/avatar_creator_portrait_1793270669063.jpg'
        ),
        content: String(raw.content ?? existing?.content ?? ''),
        mediaUrl: String(raw.mediaUrl ?? existing?.mediaUrl ?? ''),
        ...(mergedMediaUrls && mergedMediaUrls.length > 0 ? { mediaUrls: mergedMediaUrls } : {}),
        mediaType:
          raw.mediaType === 'image' || raw.mediaType === 'video' || raw.mediaType === ''
            ? raw.mediaType
            : existing?.mediaType,
        postType: (raw.postType as ServerPostItem['postType']) || existing?.postType || 'standard',
        vibeTag: String(raw.vibeTag ?? existing?.vibeTag ?? 'منشور عام'),
        pollQuestion: raw.pollQuestion ?? existing?.pollQuestion ?? '',
        pollOption1: raw.pollOption1 ?? existing?.pollOption1 ?? '',
        pollOption2: raw.pollOption2 ?? existing?.pollOption2 ?? '',
        pollVotes1: typeof raw.pollVotes1 === 'number' ? raw.pollVotes1 : existing?.pollVotes1 ?? 0,
        pollVotes2: typeof raw.pollVotes2 === 'number' ? raw.pollVotes2 : existing?.pollVotes2 ?? 0,
        capsuleUnlockDate: raw.capsuleUnlockDate ?? existing?.capsuleUnlockDate ?? '',
        audioDurationSec:
          typeof raw.audioDurationSec === 'number'
            ? raw.audioDurationSec
            : existing?.audioDurationSec ?? 0,
        likesCount: typeof raw.likesCount === 'number' ? raw.likesCount : existing?.likesCount ?? 0,
        fireCount: typeof raw.fireCount === 'number' ? raw.fireCount : existing?.fireCount ?? 0,
        mindblownCount:
          typeof raw.mindblownCount === 'number'
            ? raw.mindblownCount
            : existing?.mindblownCount ?? 0,
        ...(raw.reactionCounts && typeof raw.reactionCounts === 'object'
          ? { reactionCounts: raw.reactionCounts }
          : existing?.reactionCounts
          ? { reactionCounts: existing.reactionCounts }
          : {}),
        commentsCount:
          typeof raw.commentsCount === 'number' ? raw.commentsCount : existing?.commentsCount ?? 0,
        sharesCount:
          typeof raw.sharesCount === 'number' ? raw.sharesCount : existing?.sharesCount ?? 0,
        edited: typeof raw.edited === 'boolean' ? raw.edited : existing?.edited ?? false,
        visibility: raw.visibility === 'followers' ? 'followers' : existing?.visibility || 'public',
        status:
          raw.status === 'active' || raw.status === 'pending' || raw.status === 'archived'
            ? raw.status
            : existing?.status || 'active',
        pageId: typeof raw.pageId === 'string' ? raw.pageId : existing?.pageId,
        groupId: typeof raw.groupId === 'string' ? raw.groupId : existing?.groupId,
        groupName: typeof raw.groupName === 'string' ? raw.groupName : existing?.groupName,
        sharedOriginalPostId:
          typeof raw.sharedOriginalPostId === 'string'
            ? raw.sharedOriginalPostId
            : existing?.sharedOriginalPostId,
        sharedOriginalAuthorId:
          typeof raw.sharedOriginalAuthorId === 'string'
            ? raw.sharedOriginalAuthorId
            : existing?.sharedOriginalAuthorId,
        sharedOriginalAuthorName:
          typeof raw.sharedOriginalAuthorName === 'string'
            ? raw.sharedOriginalAuthorName
            : existing?.sharedOriginalAuthorName,
        sharedOriginalAuthorHandle:
          typeof raw.sharedOriginalAuthorHandle === 'string'
            ? raw.sharedOriginalAuthorHandle
            : existing?.sharedOriginalAuthorHandle,
        sharedOriginalAuthorAvatar:
          typeof raw.sharedOriginalAuthorAvatar === 'string'
            ? raw.sharedOriginalAuthorAvatar
            : existing?.sharedOriginalAuthorAvatar,
        sharedOriginalContent:
          typeof raw.sharedOriginalContent === 'string'
            ? raw.sharedOriginalContent
            : existing?.sharedOriginalContent,
        sharedOriginalMediaUrl:
          typeof raw.sharedOriginalMediaUrl === 'string'
            ? raw.sharedOriginalMediaUrl
            : existing?.sharedOriginalMediaUrl,
        shareUserCaption:
          typeof raw.shareUserCaption === 'string'
            ? raw.shareUserCaption
            : existing?.shareUserCaption,
        createdAtMs:
          typeof raw.createdAtMs === 'number'
            ? raw.createdAtMs
            : existing?.createdAtMs || Date.now(),
        updatedAtMs:
          typeof raw.updatedAtMs === 'number'
            ? raw.updatedAtMs
            : existing?.updatedAtMs || Date.now(),
        attachedMusic: raw.attachedMusic || existing?.attachedMusic,
        watchKind:
          raw.watchKind === 'long_video' || raw.watchKind === 'movie' || raw.watchKind === 'series'
            ? raw.watchKind
            : existing?.watchKind,
        watchTitle: typeof raw.watchTitle === 'string' ? raw.watchTitle : existing?.watchTitle,
        watchGenre: typeof raw.watchGenre === 'string' ? raw.watchGenre : existing?.watchGenre,
        watchSeason:
          typeof raw.watchSeason === 'number' ? raw.watchSeason : existing?.watchSeason,
        watchEpisode:
          typeof raw.watchEpisode === 'number' ? raw.watchEpisode : existing?.watchEpisode,
        watchDurationSec:
          typeof raw.watchDurationSec === 'number'
            ? raw.watchDurationSec
            : existing?.watchDurationSec,
        watchPosterUrl:
          typeof raw.watchPosterUrl === 'string' ? raw.watchPosterUrl : existing?.watchPosterUrl,
        watchChannelId:
          typeof raw.watchChannelId === 'string' ? raw.watchChannelId : existing?.watchChannelId,
        watchChannelName:
          typeof raw.watchChannelName === 'string'
            ? raw.watchChannelName
            : existing?.watchChannelName,
        watchChannelAvatar:
          typeof raw.watchChannelAvatar === 'string'
            ? raw.watchChannelAvatar
            : existing?.watchChannelAvatar,
      };
      byId.set(merged.id, merged);
    });

    dbData.posts = Array.from(byId.values())
      .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0))
      .slice(0, 150);
    saveDatabase(dbData);
    res.json({ ok: true, posts: dbData.posts });
  });

  // 1c2. Edit an existing post (author-verified)
  app.post('/api/posts/edit', (req, res) => {
    const { postId, requesterUid, authorId, content, mediaUrl, mediaUrls, mediaType, vibeTag } = req.body || {};
    if (!postId) {
      res.status(400).json({ ok: false, error: 'MISSING_POST_ID' });
      return;
    }
    const dbData = loadDatabase();
    const idx = dbData.posts.findIndex((p) => p.id === postId);
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'POST_NOT_FOUND' });
      return;
    }
    const existing = dbData.posts[idx];
    const actorUid = String(requesterUid || authorId || '').trim();
    if (
      actorUid &&
      existing.authorId !== actorUid &&
      actorUid !== 'admin_mk'
    ) {
      res.status(403).json({ ok: false, error: 'FORBIDDEN' });
      return;
    }

    const nextMediaUrls = Array.isArray(mediaUrls)
      ? mediaUrls.filter((u): u is string => typeof u === 'string' && u.length > 0).slice(0, 8)
      : existing.mediaUrls;

    const updatedPost: ServerPostItem = {
      ...existing,
      content: typeof content === 'string' ? content.slice(0, 2000) : existing.content,
      mediaUrl: typeof mediaUrl === 'string' ? mediaUrl : existing.mediaUrl,
      mediaUrls: Array.isArray(mediaUrls)
        ? nextMediaUrls && nextMediaUrls.length > 0
          ? nextMediaUrls
          : undefined
        : existing.mediaUrls,
      mediaType:
        mediaType === 'image' || mediaType === 'video' || mediaType === ''
          ? mediaType
          : existing.mediaType,
      vibeTag: typeof vibeTag === 'string' ? vibeTag.slice(0, 100) : existing.vibeTag,
      edited: true,
      updatedAtMs: Date.now(),
    };
    dbData.posts[idx] = updatedPost;
    saveDatabase(dbData);
    res.json({ ok: true, post: updatedPost, posts: dbData.posts });
  });

  // 1d. Delete a post by id (with optional requesterUid verification & cleanup)
  app.post('/api/posts/delete', (req, res) => {
    const { postId, requesterUid } = req.body || {};
    const dbData = loadDatabase();
    if (postId) {
      const target = dbData.posts.find((p) => p.id === postId);
      if (
        target &&
        requesterUid &&
        target.authorId !== requesterUid &&
        requesterUid !== 'admin_mk'
      ) {
        res.status(403).json({ ok: false, error: 'FORBIDDEN' });
        return;
      }
      dbData.posts = dbData.posts.filter((p) => p.id !== postId);
      if (dbData.comments && dbData.comments[postId]) {
        delete dbData.comments[postId];
      }
      if (dbData.postReactions && dbData.postReactions[postId]) {
        delete dbData.postReactions[postId];
      }
      saveDatabase(dbData);
    }
    res.json({ ok: true, posts: dbData.posts });
  });

  // 1d2. Toggle or update reaction on a post (syncs Google + Phone reactions persistently & prevents duplicates)
  app.post('/api/posts/react', (req, res) => {
    const {
      postId,
      userId,
      reactionType,
      userName,
      userHandle,
      userAvatar,
      reactionCounts: clientReactionCounts,
      likesCount,
      fireCount,
      mindblownCount,
    } = req.body || {};
    if (!postId || !userId) {
      res.status(400).json({ ok: false, error: 'MISSING_FIELDS' });
      return;
    }
    const dbData = loadDatabase();
    dbData.postReactions = dbData.postReactions || {};
    const postReactors = dbData.postReactions[postId] || {};
    const prevReactionType = extractReactionType(postReactors[userId]);
    const nextReactionType = reactionType ? String(reactionType).trim() : '';

    if (!nextReactionType) {
      delete postReactors[userId];
    } else {
      const registeredUser = dbData.users.find((u) => u.uid === userId);
      postReactors[userId] = {
        reactionType: nextReactionType,
        userName: String(userName || registeredUser?.displayName || 'مستخدم feedback').slice(0, 80),
        userHandle: String(userHandle || registeredUser?.handle || 'feedback_user').slice(0, 40),
        userAvatar: String(
          userAvatar ||
            registeredUser?.avatarUrl ||
            '/src/assets/images/avatar_creator_portrait_1793270669063.jpg'
        ).slice(0, 500),
        updatedAtMs: Date.now(),
      };
    }
    dbData.postReactions[postId] = postReactors;

    // Recompute per-reaction counts cleanly from stored reactors without duplicates
    const VALID_REACT_KEYS = ['like', 'love', 'care', 'haha', 'wow', 'sad', 'angry'];
    const countedFromReactors: Record<string, number> = {};
    Object.values(postReactors).forEach((entry) => {
      const t = extractReactionType(entry);
      if (VALID_REACT_KEYS.includes(t)) {
        countedFromReactors[t] = (countedFromReactors[t] || 0) + 1;
      }
    });

    const postIdx = dbData.posts.findIndex((p) => p.id === postId);
    let updatedPost: ServerPostItem | null = null;
    if (postIdx >= 0) {
      const existing = dbData.posts[postIdx];
      const baseReactionCounts: Record<string, number> = {
        ...(existing.reactionCounts || {}),
        ...(clientReactionCounts && typeof clientReactionCounts === 'object' ? clientReactionCounts : {}),
      };
      if (prevReactionType && VALID_REACT_KEYS.includes(prevReactionType) && !clientReactionCounts) {
        baseReactionCounts[prevReactionType] = Math.max(0, (baseReactionCounts[prevReactionType] || 1) - 1);
      }
      if (nextReactionType && VALID_REACT_KEYS.includes(nextReactionType) && !clientReactionCounts) {
        baseReactionCounts[nextReactionType] = (baseReactionCounts[nextReactionType] || 0) + 1;
      }
      VALID_REACT_KEYS.forEach((k) => {
        if ((countedFromReactors[k] || 0) > (baseReactionCounts[k] || 0)) {
          baseReactionCounts[k] = countedFromReactors[k];
        }
        if (baseReactionCounts[k] === 0) {
          delete baseReactionCounts[k];
        }
      });

      const derivedLikes = baseReactionCounts.like ?? (typeof likesCount === 'number' ? Math.max(0, likesCount) : existing.likesCount);
      const derivedFire =
        (baseReactionCounts.love || 0) + (baseReactionCounts.care || 0) > 0
          ? (baseReactionCounts.love || 0) + (baseReactionCounts.care || 0)
          : typeof fireCount === 'number'
          ? Math.max(0, fireCount)
          : existing.fireCount;
      const derivedMind =
        (baseReactionCounts.haha || 0) +
          (baseReactionCounts.wow || 0) +
          (baseReactionCounts.sad || 0) +
          (baseReactionCounts.angry || 0) >
        0
          ? (baseReactionCounts.haha || 0) +
            (baseReactionCounts.wow || 0) +
            (baseReactionCounts.sad || 0) +
            (baseReactionCounts.angry || 0)
          : typeof mindblownCount === 'number'
          ? Math.max(0, mindblownCount)
          : existing.mindblownCount;

      updatedPost = {
        ...existing,
        likesCount: typeof likesCount === 'number' ? Math.max(0, likesCount) : derivedLikes,
        fireCount: typeof fireCount === 'number' ? Math.max(0, fireCount) : derivedFire,
        mindblownCount: typeof mindblownCount === 'number' ? Math.max(0, mindblownCount) : derivedMind,
        reactionCounts: baseReactionCounts,
        updatedAtMs: Date.now(),
      };
      dbData.posts[postIdx] = updatedPost;
    }
    saveDatabase(dbData);
    res.json({
      ok: true,
      post: updatedPost,
      userReaction: nextReactionType || null,
      reactors: buildPostReactorsList(dbData, postId),
    });
  });

  // 1d2b. Fetch reactors list for a specific post
  app.get('/api/posts/:postId/reactions', (req, res) => {
    const postId = String(req.params.postId || '').trim();
    const dbData = loadDatabase();
    res.json({
      ok: true,
      reactors: buildPostReactorsList(dbData, postId),
    });
  });

  // 1d3. Increment share counter for a post
  app.post('/api/posts/share', (req, res) => {
    const { postId } = req.body || {};
    if (!postId) {
      res.status(400).json({ ok: false, error: 'MISSING_POST_ID' });
      return;
    }
    const dbData = loadDatabase();
    const idx = dbData.posts.findIndex((p) => p.id === postId);
    if (idx >= 0) {
      const existing = dbData.posts[idx];
      const nextShares = (existing.sharesCount || 0) + 1;
      dbData.posts[idx] = {
        ...existing,
        sharesCount: nextShares,
        updatedAtMs: Date.now(),
      };
      saveDatabase(dbData);
      res.json({ ok: true, sharesCount: nextShares, post: dbData.posts[idx] });
      return;
    }
    res.json({ ok: true, sharesCount: 1 });
  });

  // 1d4. Comments & Replies per Post
  app.get('/api/posts/:postId/comments', (req, res) => {
    const postId = String(req.params.postId || '').trim();
    const uid = String(req.query.uid || '').trim();
    const dbData = loadDatabase();
    const list = ((dbData.comments && dbData.comments[postId]) || []).map((c) => {
      const likesMap = (dbData.commentLikes && dbData.commentLikes[c.id]) || {};
      const realLikesCount = Object.keys(likesMap).length;
      return {
        ...c,
        likesCount: Math.max(c.likesCount || 0, realLikesCount),
      };
    });
    const commentLikes = buildCommentLikesSummary(dbData, uid);
    res.json({ ok: true, comments: list, commentLikes });
  });

  app.post('/api/posts/:postId/comments', (req, res) => {
    const postId = String(req.params.postId || '').trim();
    const rawBody = req.body || {};
    const body = rawBody.comment && typeof rawBody.comment === 'object' ? rawBody.comment : rawBody;
    const content = String(body.content || '').trim().slice(0, 600);
    const authorId = String(body.authorId || '').trim();
    if (!postId || !authorId || !content) {
      res.status(400).json({ ok: false, error: 'MISSING_COMMENT_FIELDS' });
      return;
    }
    const dbData = loadDatabase();
    dbData.comments = dbData.comments || {};
    const existingList = dbData.comments[postId] || [];
    const nowMs = Date.now();
    const commentId = String(
      body.id || `comment_${nowMs}_${crypto.randomBytes(3).toString('hex')}`
    );

    if (existingList.some((c) => c.id === commentId)) {
      res.json({ ok: true, comment: existingList.find((c) => c.id === commentId), comments: existingList });
      return;
    }

    const newComment: ServerCommentItem = {
      id: commentId,
      postId,
      authorId,
      authorName: String(body.authorName || 'مستخدم feedback').slice(0, 80),
      authorAvatar: String(
        body.authorAvatar || '/src/assets/images/avatar_creator_portrait_1793270669063.jpg'
      ),
      content,
      ...(body.parentCommentId ? { parentCommentId: String(body.parentCommentId) } : {}),
      ...(body.replyToAuthorName ? { replyToAuthorName: String(body.replyToAuthorName).slice(0, 80) } : {}),
      ...(body.mediaUrl ? { mediaUrl: String(body.mediaUrl) } : {}),
      likesCount: 0,
      createdAtMs: typeof body.createdAtMs === 'number' ? body.createdAtMs : nowMs,
      updatedAtMs: nowMs,
    };

    const nextList = [...existingList, newComment];
    dbData.comments[postId] = nextList;

    const pIdx = dbData.posts.findIndex((p) => p.id === postId);
    if (pIdx >= 0) {
      dbData.posts[pIdx] = {
        ...dbData.posts[pIdx],
        commentsCount: Math.max((dbData.posts[pIdx].commentsCount || 0) + 1, nextList.length),
        updatedAtMs: nowMs,
      };
    }
    saveDatabase(dbData);
    res.json({ ok: true, comment: newComment, comments: nextList });
  });

  // 1d4b. Edit an existing comment or reply (strictly owner-only)
  app.post('/api/posts/:postId/comments/edit', (req, res) => {
    const postId = String(req.params.postId || '').trim();
    const { commentId, requesterUid, content } = req.body || {};
    const cleanContent = String(content || '').trim().slice(0, 600);
    if (!postId || !commentId || !cleanContent) {
      res.status(400).json({ ok: false, error: 'MISSING_FIELDS' });
      return;
    }
    const dbData = loadDatabase();
    dbData.comments = dbData.comments || {};
    const existingList = dbData.comments[postId] || [];
    const idx = existingList.findIndex((c) => c.id === commentId);
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'COMMENT_NOT_FOUND' });
      return;
    }
    const target = existingList[idx];
    const actorUid = String(requesterUid || '').trim();
    if (!actorUid || (target.authorId !== actorUid && actorUid !== 'admin_mk')) {
      res.status(403).json({ ok: false, error: 'FORBIDDEN' });
      return;
    }
    const updatedComment: ServerCommentItem = {
      ...target,
      content: cleanContent,
      edited: true,
      updatedAtMs: Date.now(),
    };
    const nextList = [...existingList];
    nextList[idx] = updatedComment;
    dbData.comments[postId] = nextList;
    saveDatabase(dbData);
    res.json({ ok: true, comment: updatedComment, comments: nextList });
  });

  // 1d4c. Toggle persistent duplicate-free like/reaction on a comment or reply
  app.post('/api/posts/:postId/comments/like', (req, res) => {
    const postId = String(req.params.postId || '').trim();
    const { commentId, userId, reactionType, userName, userAvatar } = req.body || {};
    if (!postId || !commentId || !userId) {
      res.status(400).json({ ok: false, error: 'MISSING_FIELDS' });
      return;
    }
    const dbData = loadDatabase();
    dbData.commentLikes = dbData.commentLikes || {};
    const commentMap = dbData.commentLikes[commentId] || {};
    const existingEntry = commentMap[userId];
    const nextType = reactionType === null ? '' : String(reactionType || 'like').trim();

    let liked = false;
    let myReaction: string | null = null;

    if (!nextType || (existingEntry && existingEntry.reactionType === nextType)) {
      delete commentMap[userId];
      liked = false;
      myReaction = null;
    } else {
      const regUser = dbData.users.find((u) => u.uid === userId);
      commentMap[userId] = {
        reactionType: nextType,
        userName: String(userName || regUser?.displayName || 'مستخدم feedback').slice(0, 80),
        userAvatar: String(userAvatar || regUser?.avatarUrl || '').slice(0, 500),
        updatedAtMs: Date.now(),
      };
      liked = true;
      myReaction = nextType;
    }
    dbData.commentLikes[commentId] = commentMap;
    const realLikesCount = Object.keys(commentMap).length;

    if (dbData.comments && Array.isArray(dbData.comments[postId])) {
      dbData.comments[postId] = dbData.comments[postId].map((c) =>
        c.id === commentId ? { ...c, likesCount: realLikesCount, updatedAtMs: Date.now() } : c
      );
    }
    saveDatabase(dbData);
    res.json({
      ok: true,
      commentId,
      liked,
      myReaction,
      likesCount: realLikesCount,
    });
  });

  app.post('/api/posts/:postId/comments/delete', (req, res) => {
    const postId = String(req.params.postId || '').trim();
    const { commentId, requesterUid } = req.body || {};
    if (!postId || !commentId) {
      res.status(400).json({ ok: false, error: 'MISSING_FIELDS' });
      return;
    }
    const dbData = loadDatabase();
    dbData.comments = dbData.comments || {};
    const existingList = dbData.comments[postId] || [];
    const targetComment = existingList.find((c) => c.id === commentId);
    const parentPost = dbData.posts.find((p) => p.id === postId);

    if (
      targetComment &&
      requesterUid &&
      targetComment.authorId !== requesterUid &&
      parentPost?.authorId !== requesterUid &&
      requesterUid !== 'admin_mk'
    ) {
      res.status(403).json({ ok: false, error: 'FORBIDDEN' });
      return;
    }

    const removedIds = new Set(
      existingList
        .filter((c) => c.id === commentId || c.parentCommentId === commentId)
        .map((c) => c.id)
    );
    const nextList = existingList.filter((c) => !removedIds.has(c.id));
    dbData.comments[postId] = nextList;
    if (dbData.commentLikes) {
      removedIds.forEach((rid) => {
        delete dbData.commentLikes![rid];
      });
    }

    const pIdx = dbData.posts.findIndex((p) => p.id === postId);
    if (pIdx >= 0) {
      dbData.posts[pIdx] = {
        ...dbData.posts[pIdx],
        commentsCount: nextList.length,
        updatedAtMs: Date.now(),
      };
    }
    saveDatabase(dbData);
    res.json({ ok: true, comments: nextList });
  });

  // 1d5. User Saved Bookmarks (Sync for Phone + Google users)
  app.get('/api/bookmarks', (req, res) => {
    const uid = String(req.query.uid || '').trim();
    const dbData = loadDatabase();
    const list = (uid && dbData.bookmarks && dbData.bookmarks[uid]) || [];
    res.json({ ok: true, bookmarks: list });
  });

  app.post('/api/bookmarks/toggle', (req, res) => {
    const { uid, postId } = req.body || {};
    if (!uid || !postId) {
      res.status(400).json({ ok: false, error: 'MISSING_FIELDS' });
      return;
    }
    const dbData = loadDatabase();
    dbData.bookmarks = dbData.bookmarks || {};
    const currentList = Array.isArray(dbData.bookmarks[uid]) ? dbData.bookmarks[uid] : [];
    const exists = currentList.includes(postId);
    const nextList = exists
      ? currentList.filter((id) => id !== postId)
      : [postId, ...currentList];
    dbData.bookmarks[uid] = nextList;
    saveDatabase(dbData);
    res.json({ ok: true, bookmarked: !exists, bookmarks: nextList });
  });

  // 1e. Watch Channels (Create / Update / List)
  app.get('/api/watch/channels', (_req, res) => {
    const dbData = loadDatabase();
    res.json({ channels: dbData.watchChannels || [] });
  });

  app.post('/api/watch/channels', (req, res) => {
    const body = req.body || {};
    const ownerUid = String(body.ownerUid || '').trim();
    const name = String(body.name || '').trim().slice(0, 80);
    const avatarUrl = String(body.avatarUrl || '').trim();
    const description = String(body.description || '').trim().slice(0, 300);

    if (!ownerUid || !name || !avatarUrl) {
      res.status(400).json({ ok: false, error: 'MISSING_CHANNEL_FIELDS' });
      return;
    }

    const dbData = loadDatabase();
    const existingList = dbData.watchChannels || [];
    const existingIdx = existingList.findIndex(
      (c) => c.ownerUid === ownerUid || (body.id && c.id === body.id)
    );
    const nowMs = Date.now();
    const channel: ServerWatchChannel = {
      id:
        existingIdx >= 0
          ? existingList[existingIdx].id
          : String(body.id || `wch_${ownerUid}_${nowMs}`),
      ownerUid,
      name,
      avatarUrl,
      description,
      createdAtMs: existingIdx >= 0 ? existingList[existingIdx].createdAtMs : nowMs,
      updatedAtMs: nowMs,
    };

    const nextChannels =
      existingIdx >= 0
        ? existingList.map((c, idx) => (idx === existingIdx ? channel : c))
        : [channel, ...existingList];

    // Also update existing watch posts authored by this owner so channel avatar/name stays fresh
    dbData.posts = dbData.posts.map((p) =>
      p.authorId === ownerUid && (p.watchKind || p.watchChannelId === channel.id)
        ? {
            ...p,
            watchChannelId: channel.id,
            watchChannelName: channel.name,
            watchChannelAvatar: channel.avatarUrl,
          }
        : p
    );
    dbData.watchChannels = nextChannels;
    saveDatabase(dbData);
    res.json({ ok: true, channel, channels: nextChannels });
  });

  // 2. Sync / Register / Update one or multiple user accounts into the shared platform directory
  app.post('/api/users/sync', (req, res) => {
    const body = req.body || {};
    const list: Partial<ServerRegisteredUser>[] = [];
    if (Array.isArray(body.users)) {
      list.push(...body.users);
    }
    if (body.user && typeof body.user === 'object') {
      list.push(body.user);
    }
    const updated = upsertUsersIntoDb(list);
    const dbData = loadDatabase();
    res.json({
      users: updated.map(sanitizePublicUser),
      friendRelations: buildFriendRelationsByUser(dbData.friendRelations),
      friendRequestsList: dbData.friendRelations,
      posts: dbData.posts,
    });
  });

  // 2b. Persist per-account app theme selection (survives across sessions/devices)
  app.post('/api/users/theme', (req, res) => {
    const body = req.body || {};
    const uid = String(body.uid || '').trim();
    const rawThemeId = String(body.appThemeId || '').trim();
    const validThemes = new Set(['burgundy', 'royal_blue', 'modern_green', 'elegant_purple']);
    if (!uid || !validThemes.has(rawThemeId)) {
      res.status(400).json({ ok: false, error: 'INVALID_THEME_PAYLOAD' });
      return;
    }
    const appThemeId = rawThemeId as
      | 'burgundy'
      | 'royal_blue'
      | 'modern_green'
      | 'elegant_purple';
    const rawThemeColor =
      typeof body.themeColor === 'string' && body.themeColor.trim().length > 0
        ? body.themeColor.trim().slice(0, 30)
        : undefined;

    const dbData = loadDatabase();
    let updatedUser: ServerRegisteredUser | null = null;
    dbData.users = dbData.users.map((u) => {
      if (u.uid !== uid) return u;
      updatedUser = {
        ...u,
        appThemeId,
        ...(rawThemeColor ? { themeColor: rawThemeColor } : {}),
        updatedAtMs: Date.now(),
      };
      return updatedUser;
    });
    if (updatedUser) {
      saveDatabase(dbData);
      res.json({ ok: true, user: sanitizePublicUser(updatedUser) });
      return;
    }
    res.json({ ok: true, user: null });
  });

  // 3. Cross-device Login verification (allows logging into a registered account from any device/browser)
  app.post('/api/users/login', (req, res) => {
    const { identifierOrHandle, password } = req.body || {};
    const rawId = String(identifierOrHandle || '').trim().toLowerCase();
    const cleanHandle = normalizeHandle(rawId);
    const pass = String(password || '');

    const dbData = loadDatabase();
    const matching = dbData.users.filter(
      (u) =>
        (u.identifier && u.identifier.toLowerCase() === rawId) ||
        normalizeHandle(u.handle) === cleanHandle
    );

    if (matching.length === 0) {
      res.status(404).json({ error: 'ACCOUNT_NOT_FOUND' });
      return;
    }

    const found =
      matching.find(
        (u) => normalizeHandle(u.handle) === cleanHandle && (!u.password || u.password === pass)
      ) || matching.find((u) => !u.password || u.password === pass);

    if (!found) {
      res.status(401).json({ error: 'INVALID_PASSWORD' });
      return;
    }

    res.json({ account: found });
  });

  // 3b. Private & Public Chat Messages (Hybrid persistence + Cross-account sync for Phone & Google users)
  app.get('/api/messages', (req, res) => {
    const uid = String(req.query.uid || '').trim();
    const dbData = loadDatabase();
    const allMsgs = dbData.messages || [];
    const filteredMsgs = uid
      ? allMsgs.filter(
          (m) =>
            m.visibility === 'public' ||
            m.senderId === uid ||
            m.recipientId === uid
        )
      : allMsgs.filter((m) => m.visibility === 'public');

    const nowMs = Date.now();
    const activeConversations = (dbData.conversations || []).filter(
      (c) =>
        uid &&
        (c.participant1 === uid || c.participant2 === uid) &&
        c.typingUntilMs > nowMs
    );

    res.json({
      ok: true,
      messages: filteredMsgs.sort((a, b) => a.createdAtMs - b.createdAtMs),
      conversations: activeConversations,
    });
  });

  app.post('/api/messages/send', (req, res) => {
    const body = req.body || {};
    const id = String(body.id || '').trim();
    const senderId = String(body.senderId || '').trim();
    const recipientId = String(body.recipientId || 'all').trim();
    const text = String(body.text || '').trim().slice(0, 1000);
    if (!id || !senderId || !recipientId || !text) {
      res.status(400).json({ ok: false, error: 'MISSING_MESSAGE_FIELDS' });
      return;
    }

    const dbData = loadDatabase();
    const list = dbData.messages || [];
    const existing = list.find((m) => m.id === id);
    if (existing) {
      // Idempotency guard: prevent duplicate messages on weak internet retries
      res.json({ ok: true, deduplicated: true, message: existing });
      return;
    }

    const nowMs = Date.now();
    const visibility: 'private' | 'public' =
      body.visibility === 'public' || recipientId === 'all' ? 'public' : 'private';
    const sortedPair = [senderId, recipientId].sort().join('__');
    const conversationId =
      typeof body.conversationId === 'string' && body.conversationId.trim()
        ? body.conversationId.trim().slice(0, 128)
        : visibility === 'public'
        ? 'public_live_chat'
        : `dm_${sortedPair}`.slice(0, 128);

    const newMsg: ServerChatMessage = {
      id,
      senderId,
      senderName: String(body.senderName || 'مستخدم').trim().slice(0, 80),
      senderAvatar: String(body.senderAvatar || '').trim().slice(0, 500),
      recipientId,
      conversationId,
      text,
      mediaUrl: typeof body.mediaUrl === 'string' ? body.mediaUrl.slice(0, 900000) : '',
      mediaType:
        body.mediaType === 'image' ||
        body.mediaType === 'video' ||
        body.mediaType === 'file' ||
        body.mediaType === 'audio'
          ? body.mediaType
          : '',
      fileName: typeof body.fileName === 'string' ? body.fileName.slice(0, 160) : undefined,
      fileSize: typeof body.fileSize === 'number' ? body.fileSize : undefined,
      audioUrl: typeof body.audioUrl === 'string' ? body.audioUrl.slice(0, 900000) : undefined,
      audioDurationSec:
        typeof body.audioDurationSec === 'number' ? body.audioDurationSec : undefined,
      replyToId: typeof body.replyToId === 'string' ? body.replyToId.slice(0, 128) : undefined,
      replyToText: typeof body.replyToText === 'string' ? body.replyToText.slice(0, 300) : undefined,
      replyToSenderName:
        typeof body.replyToSenderName === 'string'
          ? body.replyToSenderName.slice(0, 80)
          : undefined,
      edited: false,
      deletedForEveryone: false,
      status: 'sent',
      visibility,
      createdAtMs: typeof body.createdAtMs === 'number' ? body.createdAtMs : nowMs,
      updatedAtMs: nowMs,
    };

    dbData.messages = [...list, newMsg].slice(-2000);
    saveDatabase(dbData);
    res.json({ ok: true, message: newMsg });
  });

  app.post('/api/messages/edit', (req, res) => {
    const { messageId, requesterUid, newText } = req.body || {};
    const cleanId = String(messageId || '').trim();
    const cleanUid = String(requesterUid || '').trim();
    const cleanText = String(newText || '').trim().slice(0, 1000);
    if (!cleanId || !cleanUid || !cleanText) {
      res.status(400).json({ ok: false, error: 'MISSING_FIELDS' });
      return;
    }

    const dbData = loadDatabase();
    const list = dbData.messages || [];
    const idx = list.findIndex((m) => m.id === cleanId);
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'MESSAGE_NOT_FOUND' });
      return;
    }
    if (list[idx].senderId !== cleanUid) {
      res.status(403).json({ ok: false, error: 'FORBIDDEN_NOT_SENDER' });
      return;
    }
    if (list[idx].deletedForEveryone) {
      res.status(400).json({ ok: false, error: 'CANNOT_EDIT_DELETED' });
      return;
    }

    const updated: ServerChatMessage = {
      ...list[idx],
      text: cleanText,
      edited: true,
      updatedAtMs: Date.now(),
    };
    dbData.messages = list.map((m, i) => (i === idx ? updated : m));
    saveDatabase(dbData);
    res.json({ ok: true, message: updated });
  });

  app.post('/api/messages/delete', (req, res) => {
    const { messageId, requesterUid } = req.body || {};
    const cleanId = String(messageId || '').trim();
    const cleanUid = String(requesterUid || '').trim();
    if (!cleanId || !cleanUid) {
      res.status(400).json({ ok: false, error: 'MISSING_FIELDS' });
      return;
    }

    const dbData = loadDatabase();
    const list = dbData.messages || [];
    const idx = list.findIndex((m) => m.id === cleanId);
    if (idx === -1) {
      res.status(404).json({ ok: false, error: 'MESSAGE_NOT_FOUND' });
      return;
    }
    if (list[idx].senderId !== cleanUid) {
      res.status(403).json({ ok: false, error: 'FORBIDDEN_NOT_SENDER' });
      return;
    }

    const updated: ServerChatMessage = {
      ...list[idx],
      text: 'تم حذف هذه الرسالة',
      mediaUrl: '',
      mediaType: '',
      fileName: undefined,
      fileSize: undefined,
      audioUrl: undefined,
      deletedForEveryone: true,
      updatedAtMs: Date.now(),
    };
    dbData.messages = list.map((m, i) => (i === idx ? updated : m));
    saveDatabase(dbData);
    res.json({ ok: true, message: updated });
  });

  app.post('/api/messages/status', (req, res) => {
    const { messageIds, requesterUid, status } = req.body || {};
    const cleanUid = String(requesterUid || '').trim();
    if (!Array.isArray(messageIds) || !cleanUid || (status !== 'delivered' && status !== 'read')) {
      res.status(400).json({ ok: false, error: 'INVALID_STATUS_PAYLOAD' });
      return;
    }
    const idSet = new Set(messageIds.map((x) => String(x)));
    const dbData = loadDatabase();
    const nowMs = Date.now();
    let changed = false;

    dbData.messages = (dbData.messages || []).map((m) => {
      if (!idSet.has(m.id) || m.recipientId !== cleanUid) return m;
      if (m.status === 'read') return m;
      if (status === 'delivered' && m.status === 'delivered') return m;
      changed = true;
      return {
        ...m,
        status,
        deliveredAtMs: m.deliveredAtMs || nowMs,
        readAtMs: status === 'read' ? nowMs : m.readAtMs,
        updatedAtMs: nowMs,
      };
    });
    if (changed) saveDatabase(dbData);
    res.json({ ok: true, changed });
  });

  app.post('/api/messages/typing', (req, res) => {
    const { conversationId, participant1, participant2, requesterUid, isTyping } = req.body || {};
    const cleanConvId = String(conversationId || '').trim().slice(0, 128);
    const p1 = String(participant1 || '').trim();
    const p2 = String(participant2 || '').trim();
    const uid = String(requesterUid || '').trim();
    if (!cleanConvId || !p1 || !p2 || !uid || (uid !== p1 && uid !== p2)) {
      res.status(400).json({ ok: false, error: 'INVALID_TYPING_PAYLOAD' });
      return;
    }

    const dbData = loadDatabase();
    const nowMs = Date.now();
    const convs = dbData.conversations || [];
    const nextEntry: ServerConversationTyping = {
      id: cleanConvId,
      participant1: p1,
      participant2: p2,
      typingUid: isTyping ? uid : '',
      typingUntilMs: isTyping ? nowMs + 5000 : 0,
      updatedAtMs: nowMs,
    };
    const idx = convs.findIndex((c) => c.id === cleanConvId);
    dbData.conversations =
      idx >= 0 ? convs.map((c, i) => (i === idx ? nextEntry : c)) : [...convs, nextEntry];
    saveDatabase(dbData);
    res.json({ ok: true, conversation: nextEntry });
  });

  // 4. Friend requests & friendship lifecycle (pending -> accept/reject; prevent self/duplicate/auto-accept)
  app.get('/api/friends', (req, res) => {
    const uid = String(req.query.uid || '').trim();
    const dbData = loadDatabase();
    const map = buildFriendRelationsByUser(dbData.friendRelations);
    const scopedList = uid
      ? dbData.friendRelations.filter((r) => r.fromUid === uid || r.toUid === uid)
      : dbData.friendRelations;
    res.json({
      ok: true,
      friendRelations: map,
      friendRequestsList: scopedList,
    });
  });

  app.post('/api/friends/action', (req, res) => {
    const { fromUser, fromUid, toUser, toUid, actorUid, action } = req.body || {};
    const senderUid = String(fromUser?.uid || fromUid || '').trim();
    const targetUid = String(toUser?.uid || toUid || '').trim();
    const resolvedActorUid = String(actorUid || senderUid || '').trim();
    const normalizedAction = String(action || 'send').trim().toLowerCase();

    if (!senderUid || !targetUid || senderUid === 'local_mobile_user' || targetUid === 'local_mobile_user') {
      res.status(400).json({ ok: false, error: 'MISSING_FIELDS' });
      return;
    }

    if (senderUid === targetUid) {
      res.status(400).json({ ok: false, error: 'CANNOT_ADD_SELF' });
      return;
    }

    const dbData = loadDatabase();
    const nowMs = Date.now();
    const existingIdx = dbData.friendRelations.findIndex(
      (r) =>
        (r.fromUid === senderUid && r.toUid === targetUid) ||
        (r.fromUid === targetUid && r.toUid === senderUid)
    );
    const existing = existingIdx !== -1 ? dbData.friendRelations[existingIdx] : null;

    if (normalizedAction === 'remove' || normalizedAction === 'cancel' || normalizedAction === 'unfriend') {
      if (existingIdx !== -1 && existing) {
        if (
          resolvedActorUid &&
          existing.fromUid !== resolvedActorUid &&
          existing.toUid !== resolvedActorUid
        ) {
          res.status(403).json({ ok: false, error: 'FORBIDDEN' });
          return;
        }
        dbData.friendRelations.splice(existingIdx, 1);
        saveDatabase(dbData);
      }
      res.json({
        ok: true,
        status: 'removed',
        friendRelations: buildFriendRelationsByUser(dbData.friendRelations),
        friendRequestsList: dbData.friendRelations,
      });
      return;
    }

    if (normalizedAction === 'accept') {
      if (!existing || existing.status !== 'pending') {
        res.status(404).json({ ok: false, error: 'PENDING_REQUEST_NOT_FOUND' });
        return;
      }
      // Strictly enforce that ONLY the recipient can accept a pending request
      if (existing.toUid !== resolvedActorUid) {
        res.status(403).json({ ok: false, error: 'ONLY_RECIPIENT_CAN_ACCEPT' });
        return;
      }
      const updatedRel: ServerFriendRelation = {
        ...existing,
        status: 'friends',
        updatedAtMs: nowMs,
      };
      dbData.friendRelations[existingIdx] = updatedRel;
      saveDatabase(dbData);
      res.json({
        ok: true,
        status: 'friends',
        relation: updatedRel,
        friendRelations: buildFriendRelationsByUser(dbData.friendRelations),
        friendRequestsList: dbData.friendRelations,
      });
      return;
    }

    if (normalizedAction === 'reject' || normalizedAction === 'decline') {
      if (!existing || existing.status !== 'pending') {
        res.status(404).json({ ok: false, error: 'PENDING_REQUEST_NOT_FOUND' });
        return;
      }
      if (existing.toUid !== resolvedActorUid) {
        res.status(403).json({ ok: false, error: 'ONLY_RECIPIENT_CAN_REJECT' });
        return;
      }
      const rejectedRel: ServerFriendRelation = {
        ...existing,
        status: 'rejected',
        updatedAtMs: nowMs,
      };
      dbData.friendRelations[existingIdx] = rejectedRel;
      saveDatabase(dbData);
      res.json({
        ok: true,
        status: 'rejected',
        relation: rejectedRel,
        friendRelations: buildFriendRelationsByUser(dbData.friendRelations),
        friendRequestsList: dbData.friendRelations,
      });
      return;
    }

    // Default: 'send' / 'request' -> ALWAYS creates 'pending' ONLY, never 'friends'
    if (existing) {
      if (existing.status === 'friends' || existing.status === 'accepted') {
        res.json({
          ok: false,
          error: 'ALREADY_FRIENDS',
          relation: existing,
          friendRelations: buildFriendRelationsByUser(dbData.friendRelations),
          friendRequestsList: dbData.friendRelations,
        });
        return;
      }
      if (existing.status === 'pending') {
        const errCode =
          existing.fromUid === senderUid ? 'DUPLICATE_REQUEST' : 'INCOMING_REQUEST_EXISTS';
        res.json({
          ok: false,
          error: errCode,
          relation: existing,
          friendRelations: buildFriendRelationsByUser(dbData.friendRelations),
          friendRequestsList: dbData.friendRelations,
        });
        return;
      }
    }

    const senderDb = dbData.users.find((u) => u.uid === senderUid);
    const targetDb = dbData.users.find((u) => u.uid === targetUid);

    const relation: ServerFriendRelation = {
      id: `fr_${senderUid}__${targetUid}`,
      fromUid: senderUid,
      fromName: String(fromUser?.displayName || senderDb?.displayName || 'مستخدم feedback').slice(0, 80),
      fromHandle: normalizeHandle(fromUser?.handle || senderDb?.handle || senderUid) || senderUid,
      fromAvatar: String(
        fromUser?.avatarUrl ||
          senderDb?.avatarUrl ||
          '/src/assets/images/avatar_creator_portrait_1793270669063.jpg'
      ).slice(0, 500),
      fromBio: String(
        fromUser?.bio || senderDb?.bio || 'عضو مسجل في تطبيق feedback الاجتماعي'
      ).slice(0, 280),
      toUid: targetUid,
      toName: String(toUser?.displayName || targetDb?.displayName || 'مستخدم feedback').slice(0, 80),
      toHandle: normalizeHandle(toUser?.handle || targetDb?.handle || targetUid) || targetUid,
      toAvatar: String(
        toUser?.avatarUrl ||
          targetDb?.avatarUrl ||
          '/src/assets/images/avatar_creator_portrait_1793270669063.jpg'
      ).slice(0, 500),
      status: 'pending',
      createdAtMs: existing?.createdAtMs || nowMs,
      updatedAtMs: nowMs,
    };

    if (existingIdx !== -1) {
      dbData.friendRelations[existingIdx] = relation;
    } else {
      dbData.friendRelations.unshift(relation);
    }

    saveDatabase(dbData);
    res.json({
      ok: true,
      status: 'pending',
      relation,
      friendRelations: buildFriendRelationsByUser(dbData.friendRelations),
      friendRequestsList: dbData.friendRelations,
    });
  });

  // ============================================================================
  // 5. DRAMA LIVE / IPTV PLAYER ROUTES (FG CODE, M3U PARSER & XTREAM CODES API)
  // ============================================================================
  const IPTV_DB_PATH = path.join(__dirname, 'iptv-codes-db.json');

  interface StoredFgCodeEntry {
    code: string;
    name: string;
    type: 'm3u' | 'xtream' | 'raw_m3u';
    m3uUrl?: string;
    rawM3u?: string;
    xtreamHost?: string;
    xtreamUser?: string;
    xtreamPass?: string;
    createdAtMs: number;
  }

  interface ParsedIptvEntry {
    id: string;
    name: string;
    logo: string;
    group: string;
    url: string;
    mediaType: 'live' | 'movie' | 'series';
  }

  function loadIptvCodes(): StoredFgCodeEntry[] {
    try {
      if (fs.existsSync(IPTV_DB_PATH)) {
        const raw = fs.readFileSync(IPTV_DB_PATH, 'utf-8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed?.fgCodes)) return parsed.fgCodes;
      }
    } catch {
      // Ignore read errors
    }
    return [];
  }

  function saveIptvCodes(fgCodes: StoredFgCodeEntry[]): void {
    try {
      fs.writeFileSync(IPTV_DB_PATH, JSON.stringify({ fgCodes }, null, 2), 'utf-8');
    } catch {
      // Ignore write errors
    }
  }

  function isSafeExternalHttpUrl(rawUrl: string): boolean {
    try {
      const parsed = new URL(rawUrl.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
      const host = parsed.hostname.toLowerCase();
      if (
        !host ||
        host === 'localhost' ||
        host === '0.0.0.0' ||
        host === '::1' ||
        host === '[::1]' ||
        host.endsWith('.local') ||
        host.startsWith('127.') ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        host.startsWith('169.254.') ||
        /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
      ) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  function parseM3UContent(rawText: string): ParsedIptvEntry[] {
    const lines = rawText.replace(/\r\n/g, '\n').split('\n');
    const items: ParsedIptvEntry[] = [];
    let pendingMeta: { name: string; logo: string; group: string } | null = null;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      if (line.startsWith('#EXTINF')) {
        const logoMatch = line.match(/tvg-logo="([^"]*)"/i);
        const groupMatch = line.match(/group-title="([^"]*)"/i);
        const commaIdx = line.lastIndexOf(',');
        const titlePart = commaIdx !== -1 ? line.slice(commaIdx + 1).trim() : '';
        const nameMatch = line.match(/tvg-name="([^"]*)"/i);
        pendingMeta = {
          name: titlePart || (nameMatch ? nameMatch[1].trim() : '') || `قناة ${items.length + 1}`,
          logo: logoMatch ? logoMatch[1].trim() : '',
          group: (groupMatch ? groupMatch[1].trim() : '') || 'قنوات عامة',
        };
      } else if (!line.startsWith('#') && /^https?:\/\//i.test(line)) {
        const meta = pendingMeta || {
          name: `قناة ${items.length + 1}`,
          logo: '',
          group: 'قنوات عامة',
        };
        const lowerUrl = line.toLowerCase();
        const isDirectVideoFile = /\.(mp4|mkv|avi|mov|webm)(\?|$)/i.test(lowerUrl);
        let mediaType: 'live' | 'movie' | 'series' = 'live';
        if (lowerUrl.includes('/series/')) {
          mediaType = 'series';
        } else if (lowerUrl.includes('/movie/') || lowerUrl.includes('/vod/') || isDirectVideoFile) {
          mediaType = 'movie';
        }

        items.push({
          id: `m3u_${items.length + 1}`,
          name: meta.name,
          logo: meta.logo,
          group: meta.group,
          url: line,
          mediaType,
        });
        pendingMeta = null;
      }
      if (items.length >= 2500) break;
    }
    return items;
  }

  async function fetchTextWithTimeout(targetUrl: string, timeoutMs = 15000): Promise<string> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(targetUrl, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'DramaLive/5.0 (Linux; Android IPTV Player)',
          Accept: '*/*',
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return await response.text();
    } finally {
      clearTimeout(timer);
    }
  }

  interface CachedFreeCatalogData {
    fetchedAt: number;
    channels: (ParsedIptvEntry & { region: 'egypt' | 'arab' | 'world' })[];
    rssVod: {
      id: string;
      title: string;
      channelTitle: string;
      category: string;
      type: 'series' | 'movie' | 'program';
      origin: 'arabic' | 'global';
      streamId: string;
      thumbnail: string;
    }[];
  }

  let freeCatalogCache: CachedFreeCatalogData | null = null;

  async function getFreeCatalogData(): Promise<CachedFreeCatalogData> {
    if (freeCatalogCache && Date.now() - freeCatalogCache.fetchedAt < 30 * 60 * 1000) {
      return freeCatalogCache;
    }

    const sources: { url: string; region: 'egypt' | 'arab' | 'world'; limit: number; groupPrefix?: string }[] = [
      { url: 'https://iptv-org.github.io/iptv/countries/eg.m3u', region: 'egypt', limit: 60 },
      { url: 'https://iptv-org.github.io/iptv/languages/ara.m3u', region: 'arab', limit: 140 },
      { url: 'https://iptv-org.github.io/iptv/categories/movies.m3u', region: 'world', limit: 45, groupPrefix: 'أفلام عالمية' },
      { url: 'https://iptv-org.github.io/iptv/categories/series.m3u', region: 'world', limit: 35, groupPrefix: 'مسلسلات عالمية' },
      { url: 'https://iptv-org.github.io/iptv/categories/sports.m3u', region: 'world', limit: 35, groupPrefix: 'رياضة عالمية' },
      { url: 'https://iptv-org.github.io/iptv/categories/documentary.m3u', region: 'world', limit: 25, groupPrefix: 'وثائقيات عالمية' },
      { url: 'https://iptv-org.github.io/iptv/categories/kids.m3u', region: 'world', limit: 25, groupPrefix: 'أطفال' },
    ];

    const results = await Promise.all(
      sources.map(async (src) => {
        try {
          const text = await fetchTextWithTimeout(src.url, 10000);
          const parsed = parseM3UContent(text).filter((item) => item.url.startsWith('https://'));
          return parsed.slice(0, src.limit).map((item) => ({
            ...item,
            id: `fta_${src.region}_${crypto.createHash('sha1').update(item.url).digest('hex').slice(0, 12)}`,
            group: src.groupPrefix || item.group,
            region: src.region,
          }));
        } catch {
          return [];
        }
      })
    );

    const seenUrls = new Set<string>();
    const seenIds = new Set<string>();
    const channels: CachedFreeCatalogData['channels'] = [];
    results.flat().forEach((ch) => {
      if (!seenUrls.has(ch.url) && !seenIds.has(ch.id)) {
        seenUrls.add(ch.url);
        seenIds.add(ch.id);
        channels.push(ch);
      }
    });

    // Also pull latest verified public official episodes/movies/programs via YouTube RSS
    const rssSources: {
      channelId: string;
      channelTitle: string;
      category: string;
      type: 'series' | 'movie' | 'program';
      origin: 'arabic' | 'global';
    }[] = [
      { channelId: 'UCqW7G8SmyeEeQYzLOk5tdSg', channelTitle: 'الدحيح - أحمد الغندور', category: 'ثقافة وعلوم وبرامج', type: 'program', origin: 'arabic' },
      { channelId: 'UC1EU5UfXCmXNqvOy1OWFAAA', channelTitle: 'صاحبة السعادة', category: 'برامج حوارية مصرية', type: 'program', origin: 'arabic' },
      { channelId: 'UC0LSnqrwqtMwl2YwfUpO66g', channelTitle: 'الجزيرة الوثائقية', category: 'برامج ووثائقيات عربية', type: 'program', origin: 'arabic' },
      { channelId: 'UCrIy5XTmRPwZPOlilXDWacA', channelTitle: 'ماسبيرو دراما - مسلسلات مصرية', category: 'مسلسلات الزمن الجميل', type: 'series', origin: 'arabic' },
      { channelId: 'UColf1L4k9OVGwzuwNkzEOLg', channelTitle: 'ماسبيرو زمان - روائع الدراما', category: 'مسلسلات كلاسيكية مصرية', type: 'series', origin: 'arabic' },
      { channelId: 'UC3Dci3BzZXDo4jw4dU8KqWg', channelTitle: 'CBC دراما - مسلسلات عربية', category: 'دراما مصرية وعربية', type: 'series', origin: 'arabic' },
      { channelId: 'UCmgbOjLSiYzGJ7GNSnNJLXA', channelTitle: 'سينرجي - مسلسلات رمضان', category: 'مسلسلات مصرية حديثة', type: 'series', origin: 'arabic' },
      { channelId: 'UCk554VGjGrZsLBUPW11cC7A', channelTitle: 'العدل جروب - دراما مصرية', category: 'مسلسلات العدل جروب', type: 'series', origin: 'arabic' },
      { channelId: 'UCBAEVMr0li9YYF8IwZHfusw', channelTitle: 'MBC دراما', category: 'مسلسلات عربية وخليجية', type: 'series', origin: 'arabic' },
      { channelId: 'UC39t9YJ_RzgKmmAkq19lhYw', channelTitle: 'روتانا سينما', category: 'أفلام مصرية وعربية', type: 'movie', origin: 'arabic' },
      { channelId: 'UCVFYikepF-avelvuIaQ_lHA', channelTitle: 'Popcornflix', category: 'أفلام عالمية كاملة', type: 'movie', origin: 'global' },
      { channelId: 'UC8IHAQMuiJdY6ALuhG7iU8Q', channelTitle: 'FilmRise Movies', category: 'أفلام هوليوود مجانية', type: 'movie', origin: 'global' },
      { channelId: 'UC4ZqZ6V67OWNUxBHLLv7yAA', channelTitle: 'Watch Movies Now', category: 'أفلام رعب وإثارة عالمية', type: 'movie', origin: 'global' },
      { channelId: 'UCGBzBkV-MinlBvHBzZawfLQ', channelTitle: 'Movie Central', category: 'أفلام أكشن ودراما كاملة', type: 'movie', origin: 'global' },
      { channelId: 'UC2u3R3pjOiPZu4LtTlKkxdw', channelTitle: 'Maverick Movies', category: 'أفلام سينما مستقلة كاملة', type: 'movie', origin: 'global' },
    ];

    const rssResults = await Promise.all(
      rssSources.map(async (src) => {
        try {
          const xml = await fetchTextWithTimeout(
            `https://www.youtube.com/feeds/videos.xml?channel_id=${src.channelId}`,
            8000
          );
          const matches = [
            ...xml.matchAll(/<yt:videoId>([^<]+)<\/yt:videoId>[\s\S]*?<title>([^<]+)<\/title>/g),
          ]
            .filter((m) => {
              const title = m[2].replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
              const lower = title.toLowerCase();
              const blockedKeywords = [
                '#short',
                'shorts',
                'trailer',
                'teaser',
                'promo',
                'preview',
                'sneak peek',
                'clip',
                'featurette',
                'behind the scenes',
                'إعلان',
                'اعلان',
                'برومو',
                'تشويقي',
                'تتر',
                'مقطع',
                'أجمل مشاهد',
                'اجمل مشاهد',
                'ملخص'
              ];
              if (blockedKeywords.some((kw) => lower.includes(kw))) return false;

              if (src.type === 'movie') {
                return (
                  lower.includes('full movie') ||
                  lower.includes('full film') ||
                  lower.includes('فيلم كامل') ||
                  lower.includes('الفيلم الكامل') ||
                  (lower.includes('فيلم') && lower.includes('كامل'))
                );
              }
              if (src.type === 'series') {
                return (
                  lower.includes('الحلقة') ||
                  lower.includes('حلقة') ||
                  lower.includes('كاملة') ||
                  lower.includes('كامل') ||
                  /\bep\.?\s*\d+|\bepisode\s*\d+|\bfull episode\b/i.test(lower)
                );
              }
              return true;
            })
            .slice(0, 10);
          return matches.map((m) => ({
            id: `rss_${m[1]}`,
            title: m[2].replace(/&quot;/g, '"').replace(/&amp;/g, '&'),
            channelTitle: src.channelTitle,
            category: src.category,
            type: src.type,
            origin: src.origin,
            streamId: m[1],
            thumbnail: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg`,
          }));
        } catch {
          return [];
        }
      })
    );

    freeCatalogCache = {
      fetchedAt: Date.now(),
      channels,
      rssVod: rssResults.flat(),
    };
    return freeCatalogCache;
  }

  // Public Free-To-Air Channels & Official VOD RSS Catalog
  app.get('/api/iptv/free-catalog', async (req, res) => {
    const pack = String(req.query.pack || 'all').toLowerCase();
    try {
      const data = await getFreeCatalogData();
      const filteredChannels =
        pack === 'eg'
          ? data.channels.filter((c) => c.region === 'egypt')
          : pack === 'arab'
          ? data.channels.filter((c) => c.region === 'egypt' || c.region === 'arab')
          : pack === 'world'
          ? data.channels.filter((c) => c.region === 'world')
          : data.channels;
      res.json({
        channels: filteredChannels,
        rssVod: data.rssVod,
        totalChannels: filteredChannels.length,
      });
    } catch {
      res.json({ channels: [], rssVod: [], totalChannels: 0 });
    }
  });

  // ============================================================================
  // 5b. DATABASE LOADER API — REAL FULL MOVIES & SERIES FROM FREE APIs + JSON
  // ============================================================================
  interface DatabaseLoaderEpisode {
    id: string;
    number: number;
    title: string;
    duration: string;
    thumbnail: string;
    description: string;
    streamId: string;
    videoUrl: string;
    server2Url?: string;
  }

  interface DatabaseLoaderItem {
    id: string;
    title: string;
    category: string;
    type: 'movie' | 'series' | 'program';
    origin: 'arabic' | 'global' | 'turkish';
    region: 'egypt' | 'arab' | 'turkish' | 'global';
    year: string;
    description: string;
    cast?: string;
    director?: string;
    imageUrl: string;
    backdropUrl: string;
    rating: number;
    totalEpisodes: number;
    sourceName: string;
    episodes: DatabaseLoaderEpisode[];
  }

  interface DatabaseLoaderCache {
    fetchedAt: number;
    items: DatabaseLoaderItem[];
    sources: { id: string; name: string; count: number; status: 'ok' | 'fallback' }[];
  }

  let databaseLoaderCache: DatabaseLoaderCache | null = null;

  const DB_LOADER_BLOCKED_WORDS =
    /sex|madness|nude|naked|erotic|xxx|sin\b|marihuana|reefer|cocaine|child|molester|porn|hentai|trailer|teaser|promo|sneak peek|#short|sample|test clip/i;

  function formatMinutesArabic(secondsRaw: unknown): string {
    const secs = Number(secondsRaw || 0);
    if (!Number.isFinite(secs) || secs <= 0) return 'عرض كامل';
    const mins = Math.max(1, Math.round(secs / 60));
    return `${mins} دقيقة`;
  }

  function sanitizePlainSummary(raw: unknown, fallback: string): string {
    if (!raw) return fallback;
    const text = Array.isArray(raw) ? raw.join(' ') : String(raw);
    const stripped = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return stripped ? stripped.slice(0, 420) : fallback;
  }

  async function fetchArchiveCollectionItems(params: {
    collection: string;
    mediaType: 'movie' | 'series';
    categoryLabel: string;
    rows: number;
    maxResolved: number;
    minSeconds: number;
  }): Promise<DatabaseLoaderItem[]> {
    const searchUrl =
      `https://archive.org/advancedsearch.php?q=collection:(${encodeURIComponent(params.collection)})` +
      `+AND+mediatype:(movies)+AND+format:(MPEG4)` +
      `&fl[]=identifier,title,year,creator,description,downloads&sort[]=downloads+desc&rows=${params.rows}&page=1&output=json`;

    const raw = await fetchTextWithTimeout(searchUrl, 10000);
    const parsed = JSON.parse(raw);
    const docs: any[] = Array.isArray(parsed?.response?.docs) ? parsed.response.docs : [];

    const candidates = docs
      .filter((d) => {
        const id = String(d?.identifier || '');
        const title = String(d?.title || '');
        if (!id || !title) return false;
        if (DB_LOADER_BLOCKED_WORDS.test(id) || DB_LOADER_BLOCKED_WORDS.test(title)) return false;
        return true;
      })
      .slice(0, params.maxResolved + 8);

    const resolved: DatabaseLoaderItem[] = [];
    const batchSize = 6;

    for (let i = 0; i < candidates.length && resolved.length < params.maxResolved; i += batchSize) {
      const slice = candidates.slice(i, i + batchSize);
      const settled = await Promise.all(
        slice.map(async (docItem) => {
          const identifier = String(docItem.identifier);
          try {
            const metaRaw = await fetchTextWithTimeout(
              `https://archive.org/metadata/${encodeURIComponent(identifier)}`,
              7000
            );
            const meta = JSON.parse(metaRaw);
            const files: any[] = Array.isArray(meta?.files) ? meta.files : [];
            const mp4Files = files
              .filter(
                (f) =>
                  typeof f?.name === 'string' &&
                  f.name.toLowerCase().endsWith('.mp4') &&
                  !DB_LOADER_BLOCKED_WORDS.test(f.name) &&
                  Number(f.length || 0) >= params.minSeconds
              )
              .sort((a, b) => {
                if (params.mediaType === 'series') {
                  return String(a.name).localeCompare(String(b.name));
                }
                return Number(b.length || 0) - Number(a.length || 0);
              });

            if (mp4Files.length === 0) return null;

            const thumb = `https://archive.org/services/img/${encodeURIComponent(identifier)}`;
            const cleanId = `arc_${identifier.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 90)}`;
            const cleanTitle = String(docItem.title || identifier).trim().slice(0, 140);
            const yearStr = docItem.year ? String(docItem.year).slice(0, 10) : 'كلاسيكي';
            const creatorStr = Array.isArray(docItem.creator)
              ? docItem.creator.join(', ').slice(0, 120)
              : String(docItem.creator || 'Archive.org Public Domain').slice(0, 120);
            const desc = sanitizePlainSummary(
              docItem.description,
              `${cleanTitle} — متاح للمشاهدة الكاملة مباشرة من Archive.org.`
            );

            if (params.mediaType === 'movie') {
              const mainFile = mp4Files[0];
              const mp4Url = `https://archive.org/download/${encodeURIComponent(identifier)}/${encodeURIComponent(mainFile.name).replace(/%2F/g, '/')}`;
              return {
                id: cleanId,
                title: cleanTitle,
                category: params.categoryLabel,
                type: 'movie' as const,
                origin: 'global' as const,
                region: 'global' as const,
                year: yearStr,
                description: desc,
                cast: creatorStr,
                director: creatorStr,
                imageUrl: thumb,
                backdropUrl: thumb,
                rating: 4.8,
                totalEpisodes: 1,
                sourceName: 'Archive.org API',
                episodes: [
                  {
                    id: `${cleanId}_full`,
                    number: 1,
                    title: `${cleanTitle} — الفيلم الكامل`,
                    duration: formatMinutesArabic(mainFile.length),
                    thumbnail: thumb,
                    description: desc,
                    streamId: '',
                    videoUrl: mp4Url,
                  },
                ],
              };
            } else {
              const selectedEps = mp4Files.slice(0, 15);
              return {
                id: cleanId,
                title: cleanTitle,
                category: params.categoryLabel,
                type: 'series' as const,
                origin: 'global' as const,
                region: 'global' as const,
                year: yearStr,
                description: desc,
                cast: creatorStr,
                director: creatorStr,
                imageUrl: thumb,
                backdropUrl: thumb,
                rating: 4.8,
                totalEpisodes: selectedEps.length,
                sourceName: 'Archive.org API',
                episodes: selectedEps.map((f, idx) => {
                  const epTitleRaw = String(f.name || `الحلقة ${idx + 1}`)
                    .replace(/\.mp4$/i, '')
                    .replace(/[_]+/g, ' ')
                    .trim();
                  const mp4Url = `https://archive.org/download/${encodeURIComponent(identifier)}/${encodeURIComponent(f.name).replace(/%2F/g, '/')}`;
                  return {
                    id: `${cleanId}_ep_${idx + 1}`,
                    number: idx + 1,
                    title: `الحلقة ${idx + 1}: ${epTitleRaw.slice(0, 80)}`,
                    duration: formatMinutesArabic(f.length),
                    thumbnail: thumb,
                    description: desc,
                    streamId: '',
                    videoUrl: mp4Url,
                  };
                }),
              };
            }
          } catch {
            return null;
          }
        })
      );

      settled.forEach((item) => {
        if (item && resolved.length < params.maxResolved) {
          resolved.push(item);
        }
      });
    }

    return resolved;
  }

  function loadStaticMediaCatalogJson(): DatabaseLoaderItem[] {
    try {
      const jsonPath = path.join(__dirname, 'public', 'data', 'media-catalog.json');
      if (!fs.existsSync(jsonPath)) return [];
      const raw = fs.readFileSync(jsonPath, 'utf-8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed?.items) ? parsed.items : [];
    } catch {
      return [];
    }
  }

  async function loadDatabaseLoaderCatalog(forceRefresh = false): Promise<DatabaseLoaderCache> {
    if (!forceRefresh && databaseLoaderCache && Date.now() - databaseLoaderCache.fetchedAt < 30 * 60 * 1000) {
      return databaseLoaderCache;
    }

    const staticJsonItems = loadStaticMediaCatalogJson();

    const [archiveMovies, archiveNoir, archiveComedy, archiveSeries, freeCatalogData] =
      await Promise.all([
        fetchArchiveCollectionItems({
          collection: 'feature_films',
          mediaType: 'movie',
          categoryLabel: 'أفلام عالمية كاملة • Archive.org',
          rows: 22,
          maxResolved: 10,
          minSeconds: 2100,
        }).catch(() => []),
        fetchArchiveCollectionItems({
          collection: 'Film_Noir',
          mediaType: 'movie',
          categoryLabel: 'أفلام غموض وجريمة • Film Noir',
          rows: 16,
          maxResolved: 8,
          minSeconds: 2100,
        }).catch(() => []),
        fetchArchiveCollectionItems({
          collection: 'Comedy_Films',
          mediaType: 'movie',
          categoryLabel: 'أفلام كوميديا عالمية • Archive.org',
          rows: 16,
          maxResolved: 6,
          minSeconds: 2100,
        }).catch(() => []),
        fetchArchiveCollectionItems({
          collection: 'classic_tv',
          mediaType: 'series',
          categoryLabel: 'مسلسلات عالمية كاملة • Archive.org',
          rows: 20,
          maxResolved: 10,
          minSeconds: 600,
        }).catch(() => []),
        getFreeCatalogData().catch(() => ({ fetchedAt: Date.now(), channels: [], rssVod: [] })),
      ]);

    const rssGrouped = new Map<string, typeof freeCatalogData.rssVod>();
    const rssItems: DatabaseLoaderItem[] = [];
    freeCatalogData.rssVod.forEach((entry, idx) => {
      if (entry.type === 'movie') {
        rssItems.push({
          id: `rss_dl_movie_${entry.streamId}`,
          title: entry.title,
          category: `${entry.channelTitle} • ${entry.category}`,
          type: 'movie',
          origin: entry.origin,
          region: entry.origin === 'arabic' ? 'egypt' : 'global',
          year: '2026',
          description: `فيلم كامل متاح عبر المصدر الرسمي (${entry.channelTitle}).`,
          imageUrl: entry.thumbnail,
          backdropUrl: entry.thumbnail,
          rating: 4.8,
          totalEpisodes: 1,
          sourceName: 'Official RSS Feed',
          episodes: [
            {
              id: entry.id || `rss_ep_${idx}`,
              number: 1,
              title: entry.title,
              duration: 'فيلم كامل',
              thumbnail: entry.thumbnail,
              description: entry.title,
              streamId: entry.streamId,
              videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            },
          ],
        });
      } else {
        const key = `${entry.type}::${entry.channelTitle}`;
        const list = rssGrouped.get(key) || [];
        list.push(entry);
        rssGrouped.set(key, list);
      }
    });

    rssGrouped.forEach((entries, key) => {
      const first = entries[0];
      const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60);
      rssItems.push({
        id: `rss_dl_${safeKey}`,
        title: `${first.channelTitle} (أحدث الحلقات)`,
        category: first.category,
        type: first.type === 'program' ? 'program' : 'series',
        origin: first.origin,
        region: first.origin === 'arabic' ? 'egypt' : 'global',
        year: '2026',
        description: `حلقات كاملة محدثة تلقائياً من القناة الرسمية: ${first.channelTitle}.`,
        imageUrl: first.thumbnail,
        backdropUrl: first.thumbnail,
        rating: 4.9,
        totalEpisodes: entries.length,
        sourceName: 'Official RSS Feed',
        episodes: entries.map((e, idx) => ({
          id: e.id || `${safeKey}_ep_${idx + 1}`,
          number: idx + 1,
          title: e.title,
          duration: 'حلقة كاملة',
          thumbnail: e.thumbnail,
          description: e.title,
          streamId: e.streamId,
          videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        })),
      });
    });

    const allCombined = [
      ...staticJsonItems,
      ...archiveMovies,
      ...archiveNoir,
      ...archiveComedy,
      ...archiveSeries,
      ...rssItems,
    ];

    const dedupMap = new Map<string, DatabaseLoaderItem>();
    const seenTitles = new Set<string>();

    allCombined.forEach((item) => {
      if (!item || !item.id || !item.title || !Array.isArray(item.episodes) || item.episodes.length === 0) {
        return;
      }
      const normTitle = item.title.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]/g, '');
      if (!dedupMap.has(item.id) && !seenTitles.has(normTitle)) {
        seenTitles.add(normTitle);
        dedupMap.set(item.id, item);
      }
    });

    const items = Array.from(dedupMap.values());
    const archiveCount = archiveMovies.length + archiveNoir.length + archiveComedy.length + archiveSeries.length;

    databaseLoaderCache = {
      fetchedAt: Date.now(),
      items,
      sources: [
        {
          id: 'archive',
          name: 'Archive.org Public Domain API',
          count: archiveCount,
          status: archiveCount > 0 ? 'ok' : 'fallback',
        },
        {
          id: 'json',
          name: 'Curated Public JSON Catalog',
          count: staticJsonItems.length,
          status: staticJsonItems.length > 0 ? 'ok' : 'fallback',
        },
        {
          id: 'rss',
          name: 'Official Broadcast RSS Feeds',
          count: rssItems.length,
          status: rssItems.length > 0 ? 'ok' : 'fallback',
        },
      ],
    };

    return databaseLoaderCache;
  }

  app.get('/api/database-loader/catalog', async (req, res) => {
    const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';
    const sourceFilter = String(req.query.source || 'all').toLowerCase();
    try {
      const data = await loadDatabaseLoaderCatalog(forceRefresh);
      const filteredItems =
        sourceFilter === 'archive'
          ? data.items.filter((i) => i.sourceName.toLowerCase().includes('archive'))
          : sourceFilter === 'json'
          ? data.items.filter((i) => i.sourceName.toLowerCase().includes('json'))
          : sourceFilter === 'rss'
          ? data.items.filter((i) => i.sourceName.toLowerCase().includes('rss'))
          : data.items;

      const moviesCount = filteredItems.filter((i) => i.type === 'movie').length;
      const seriesCount = filteredItems.filter((i) => i.type === 'series').length;
      const programsCount = filteredItems.filter((i) => i.type === 'program').length;

      res.json({
        ok: true,
        fetchedAt: data.fetchedAt,
        sources: data.sources,
        stats: {
          movies: moviesCount,
          series: seriesCount,
          programs: programsCount,
          total: filteredItems.length,
        },
        items: filteredItems,
      });
    } catch (err) {
      const fallbackItems = loadStaticMediaCatalogJson();
      res.json({
        ok: true,
        fetchedAt: Date.now(),
        sources: [
          {
            id: 'json',
            name: 'Curated Public JSON Catalog',
            count: fallbackItems.length,
            status: 'fallback',
          },
        ],
        stats: {
          movies: fallbackItems.filter((i) => i.type === 'movie').length,
          series: fallbackItems.filter((i) => i.type === 'series').length,
          programs: fallbackItems.filter((i) => i.type === 'program').length,
          total: fallbackItems.length,
        },
        items: fallbackItems,
        warning: err instanceof Error ? err.message : 'LIVE_FETCH_FALLBACK',
      });
    }
  });

  // Resolve an FG Code (either custom registered playlist or built-in open FTA pack)
  app.get('/api/iptv/fg-code/:code', async (req, res) => {
    const cleanCode = String(req.params.code || '').trim().toUpperCase();
    if (!cleanCode) {
      res.status(400).json({ found: false, error: 'MISSING_CODE' });
      return;
    }
    const list = loadIptvCodes();
    const matched = list.find((c) => c.code.toUpperCase() === cleanCode);
    if (!matched) {
      const builtInMap: Record<string, { name: string; pack: 'all' | 'eg' | 'arab' | 'world' }> = {
        FREE: { name: 'الباقة المجانية الشاملة (مصر + العرب + العالم)', pack: 'all' },
        '2024': { name: 'الباقة المفتوحة الشاملة (2024)', pack: 'all' },
        DEMO: { name: 'الباقة المفتوحة الشاملة (DEMO)', pack: 'all' },
        '0000': { name: 'الباقة المفتوحة الشاملة (0000)', pack: 'all' },
        EGYPT: { name: 'باقة القنوات المصرية المجانية', pack: 'eg' },
        ARAB: { name: 'باقة القنوات العربية المجانية', pack: 'arab' },
        WORLD: { name: 'باقة القنوات العالمية والأفلام', pack: 'world' },
      };
      const builtIn = builtInMap[cleanCode];
      if (builtIn) {
        const data = await getFreeCatalogData();
        const items =
          builtIn.pack === 'eg'
            ? data.channels.filter((c) => c.region === 'egypt')
            : builtIn.pack === 'arab'
            ? data.channels.filter((c) => c.region === 'egypt' || c.region === 'arab')
            : builtIn.pack === 'world'
            ? data.channels.filter((c) => c.region === 'world')
            : data.channels;
        res.json({
          found: true,
          builtInPack: builtIn.pack,
          entry: { code: cleanCode, name: builtIn.name, type: 'm3u', createdAtMs: Date.now() },
          items,
          rssVod: data.rssVod,
        });
        return;
      }
      res.json({ found: false, code: cleanCode });
      return;
    }

    if (matched.type === 'raw_m3u' && matched.rawM3u) {
      const items = parseM3UContent(matched.rawM3u);
      res.json({ found: true, entry: matched, items });
      return;
    }

    if (matched.type === 'm3u' && matched.m3uUrl && isSafeExternalHttpUrl(matched.m3uUrl)) {
      try {
        const text = await fetchTextWithTimeout(matched.m3uUrl);
        const items = parseM3UContent(text);
        res.json({ found: true, entry: matched, items });
        return;
      } catch (err) {
        res.status(502).json({
          found: true,
          entry: matched,
          items: [],
          error: err instanceof Error ? err.message : 'FETCH_FAILED',
        });
        return;
      }
    }

    res.json({ found: true, entry: matched, items: [] });
  });

  // Register or update a custom FG Code mapped to an M3U URL, raw M3U text, or Xtream API server
  app.post('/api/iptv/fg-code/register', (req, res) => {
    const body = req.body || {};
    const cleanCode = String(body.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const cleanName = String(body.name || `باقة FG ${cleanCode}`).trim().slice(0, 80);
    const type = body.type === 'xtream' ? 'xtream' : body.type === 'raw_m3u' ? 'raw_m3u' : 'm3u';

    if (cleanCode.length < 3 || cleanCode.length > 24) {
      res.status(400).json({ error: 'INVALID_CODE_LENGTH' });
      return;
    }

    if (type === 'm3u' && (!body.m3uUrl || !isSafeExternalHttpUrl(String(body.m3uUrl)))) {
      res.status(400).json({ error: 'INVALID_M3U_URL' });
      return;
    }
    if (type === 'xtream' && (!body.xtreamHost || !isSafeExternalHttpUrl(String(body.xtreamHost)))) {
      res.status(400).json({ error: 'INVALID_XTREAM_HOST' });
      return;
    }

    const list = loadIptvCodes().filter((item) => item.code.toUpperCase() !== cleanCode);
    const entry: StoredFgCodeEntry = {
      code: cleanCode,
      name: cleanName,
      type,
      m3uUrl: type === 'm3u' ? String(body.m3uUrl).trim() : undefined,
      rawM3u: type === 'raw_m3u' ? String(body.rawM3u || '').slice(0, 1_500_000) : undefined,
      xtreamHost: type === 'xtream' ? String(body.xtreamHost).trim().replace(/\/+$/, '') : undefined,
      xtreamUser: type === 'xtream' ? String(body.xtreamUser || '').trim() : undefined,
      xtreamPass: type === 'xtream' ? String(body.xtreamPass || '').trim() : undefined,
      createdAtMs: Date.now(),
    };

    list.unshift(entry);
    saveIptvCodes(list.slice(0, 200));
    res.json({ ok: true, entry });
  });

  // Fetch and parse any valid external M3U / M3U8 playlist or raw M3U content
  app.post('/api/iptv/fetch-m3u', async (req, res) => {
    const body = req.body || {};
    if (typeof body.rawText === 'string' && body.rawText.trim()) {
      const items = parseM3UContent(body.rawText);
      res.json({ items, total: items.length });
      return;
    }

    const rawUrl = String(body.url || '').trim();
    if (!isSafeExternalHttpUrl(rawUrl)) {
      res.status(400).json({ error: 'INVALID_OR_UNSAFE_URL' });
      return;
    }

    try {
      const content = await fetchTextWithTimeout(rawUrl);
      const items = parseM3UContent(content);
      res.json({ items, total: items.length });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'M3U_FETCH_ERROR',
      });
    }
  });

  // Xtream Codes API authentication & stream list fetcher
  app.post('/api/iptv/xtream', async (req, res) => {
    const body = req.body || {};
    const host = String(body.host || '').trim().replace(/\/+$/, '');
    const username = String(body.username || '').trim();
    const password = String(body.password || '').trim();

    if (!isSafeExternalHttpUrl(host) || !username || !password) {
      res.status(400).json({ error: 'INVALID_XTREAM_CREDENTIALS' });
      return;
    }

    const baseApi = `${host}/player_api.php?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
    try {
      const authText = await fetchTextWithTimeout(baseApi, 12000);
      const authJson = JSON.parse(authText);
      if (!authJson?.user_info || String(authJson.user_info.auth) === '0') {
        res.status(401).json({ error: 'XTREAM_AUTH_FAILED' });
        return;
      }

      const [liveCatsRaw, liveStreamsRaw, vodStreamsRaw] = await Promise.all([
        fetchTextWithTimeout(`${baseApi}&action=get_live_categories`, 12000).catch(() => '[]'),
        fetchTextWithTimeout(`${baseApi}&action=get_live_streams`, 15000).catch(() => '[]'),
        fetchTextWithTimeout(`${baseApi}&action=get_vod_streams`, 15000).catch(() => '[]'),
      ]);

      const liveCategories = JSON.parse(liveCatsRaw || '[]');
      const liveStreams = JSON.parse(liveStreamsRaw || '[]');
      const vodStreams = JSON.parse(vodStreamsRaw || '[]');

      const catMap = new Map<string, string>();
      if (Array.isArray(liveCategories)) {
        liveCategories.forEach((c: any) => {
          if (c?.category_id && c?.category_name) {
            catMap.set(String(c.category_id), String(c.category_name));
          }
        });
      }

      const items: ParsedIptvEntry[] = [];
      if (Array.isArray(liveStreams)) {
        liveStreams.slice(0, 800).forEach((s: any, idx: number) => {
          if (!s?.stream_id) return;
          items.push({
            id: `xt_live_${s.stream_id}`,
            name: String(s.name || `قناة ${idx + 1}`),
            logo: String(s.stream_icon || ''),
            group: catMap.get(String(s.category_id || '')) || 'بث مباشر',
            url: `${host}/live/${encodeURIComponent(username)}/${encodeURIComponent(password)}/${s.stream_id}.m3u8`,
            mediaType: 'live',
          });
        });
      }

      if (Array.isArray(vodStreams)) {
        vodStreams.slice(0, 400).forEach((v: any, idx: number) => {
          if (!v?.stream_id) return;
          const ext = String(v.container_extension || 'mp4').replace(/[^a-z0-9]/gi, '') || 'mp4';
          items.push({
            id: `xt_vod_${v.stream_id}`,
            name: String(v.name || `فيلم ${idx + 1}`),
            logo: String(v.stream_icon || ''),
            group: 'أفلام Xtream VOD',
            url: `${host}/movie/${encodeURIComponent(username)}/${encodeURIComponent(password)}/${v.stream_id}.${ext}`,
            mediaType: 'movie',
          });
        });
      }

      res.json({
        ok: true,
        userInfo: authJson.user_info,
        serverInfo: authJson.server_info,
        items,
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'XTREAM_CONNECTION_ERROR',
      });
    }
  });

  // ============================================================================
  // Two-Factor Authentication (2FA) via SMS OTP & Single-Use Backup Codes
  // ============================================================================
  const SECURITY_2FA_DB_PATH = path.join(__dirname, 'security-2fa-db.json');

  interface ServerBackupCodeHash {
    id: string;
    salt: string;
    hash: string;
  }

  interface ServerTwoFactorEnrollment {
    uid: string;
    enabled: boolean;
    phoneE164: string;
    phoneMasked: string;
    phoneCountryCode: string;
    deliveryProvider: 'server_otp' | 'firebase_mfa' | 'twilio_sms';
    requireOnLogin: boolean;
    requireOnProfileEdit: boolean;
    backupCodeHashes: ServerBackupCodeHash[];
    lastVerifiedAtMs: number;
    createdAtMs: number;
    updatedAtMs: number;
  }

  interface ServerTwoFactorChallenge {
    challengeId: string;
    uid: string;
    purpose: 'enroll' | 'login' | 'profile_edit' | 'disable';
    targetPhoneE164: string;
    phoneCountryCode: string;
    deliveryProvider: 'server_otp' | 'twilio_sms';
    codeSalt: string;
    codeHash: string;
    expiresAtMs: number;
    attemptsLeft: number;
    createdAtMs: number;
  }

  interface SecurityTwoFactorDb {
    enrollments: Record<string, ServerTwoFactorEnrollment>;
    challenges: Record<string, ServerTwoFactorChallenge>;
  }

  function loadSecurityTwoFactorDb(): SecurityTwoFactorDb {
    try {
      if (fs.existsSync(SECURITY_2FA_DB_PATH)) {
        const parsed = JSON.parse(
          fs.readFileSync(SECURITY_2FA_DB_PATH, 'utf-8')
        ) as Partial<SecurityTwoFactorDb>;
        const now = Date.now();
        const activeChallenges: Record<string, ServerTwoFactorChallenge> = {};
        if (parsed.challenges && typeof parsed.challenges === 'object') {
          for (const [k, ch] of Object.entries(parsed.challenges)) {
            if (ch && ch.expiresAtMs > now && ch.attemptsLeft > 0) {
              activeChallenges[k] = ch;
            }
          }
        }
        return {
          enrollments:
            parsed.enrollments && typeof parsed.enrollments === 'object'
              ? parsed.enrollments
              : {},
          challenges: activeChallenges,
        };
      }
    } catch {
      // Fallback to fresh structure
    }
    return { enrollments: {}, challenges: {} };
  }

  function saveSecurityTwoFactorDb(data: SecurityTwoFactorDb): void {
    try {
      fs.writeFileSync(SECURITY_2FA_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
    } catch {
      // Ignore write failure on read-only fs
    }
  }

  function hashSecretValue(value: string, salt: string): string {
    return crypto.createHash('sha256').update(`${salt}:${value}`).digest('hex');
  }

  function safeHashEquals(aHex: string, bHex: string): boolean {
    const aBuf = Buffer.from(aHex, 'hex');
    const bBuf = Buffer.from(bHex, 'hex');
    if (aBuf.length !== bBuf.length) return false;
    return crypto.timingSafeEqual(aBuf, bBuf);
  }

  function maskPhoneE164(phoneE164: string): string {
    const clean = phoneE164.replace(/\s+/g, '');
    if (clean.length <= 6) return `${clean.slice(0, 2)}••••`;
    const prefix = clean.slice(0, Math.min(4, clean.length - 4));
    const suffix = clean.slice(-4);
    return `${prefix} ••••• ${suffix}`;
  }

  function extractCountryCode(phoneE164: string, fallback?: string): string {
    if (fallback && /^\+[0-9]{1,5}$/.test(fallback.trim())) {
      return fallback.trim().slice(0, 8);
    }
    const knownPrefixes = ['+20', '+966', '+971', '+965', '+974', '+973', '+968', '+962', '+961', '+212', '+216', '+213', '+90', '+44', '+1'];
    const matched = knownPrefixes.find((p) => phoneE164.startsWith(p));
    return matched || phoneE164.slice(0, 3);
  }

  function generateBackupCodesSet(): {
    plainCodes: string[];
    hashedCodes: ServerBackupCodeHash[];
  } {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const plainCodes: string[] = [];
    const hashedCodes: ServerBackupCodeHash[] = [];
    for (let i = 0; i < 6; i++) {
      let raw = '';
      for (let j = 0; j < 8; j++) {
        raw += alphabet[crypto.randomInt(0, alphabet.length)];
      }
      const formatted = `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
      const salt = crypto.randomBytes(12).toString('hex');
      plainCodes.push(formatted);
      hashedCodes.push({
        id: `bk_${i}_${crypto.randomBytes(4).toString('hex')}`,
        salt,
        hash: hashSecretValue(raw, salt),
      });
    }
    return { plainCodes, hashedCodes };
  }

  async function dispatchSmsMessage(
    toPhoneE164: string,
    otpCode: string
  ): Promise<{ sentViaTwilio: boolean; providerError?: string }> {
    const sid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
    const token = (process.env.TWILIO_AUTH_TOKEN || '').trim();
    const from = (process.env.TWILIO_FROM_NUMBER || '').trim();
    if (!sid || !token || !from) {
      return { sentViaTwilio: false };
    }
    try {
      const formBody = new URLSearchParams({
        To: toPhoneE164,
        From: from,
        Body: `feedback · رمز التحقق بخطوتين (2FA) الخاص بك هو: ${otpCode}. صالح لمدة 5 دقائق ولا تشاركه مع أي شخص.`,
      });
      const twilioResp = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: formBody.toString(),
        }
      );
      if (!twilioResp.ok) {
        const errText = await twilioResp.text().catch(() => '');
        return {
          sentViaTwilio: false,
          providerError: `Twilio HTTP ${twilioResp.status}: ${errText.slice(0, 120)}`,
        };
      }
      return { sentViaTwilio: true };
    } catch (err) {
      return {
        sentViaTwilio: false,
        providerError: err instanceof Error ? err.message : 'TWILIO_NETWORK_ERROR',
      };
    }
  }

  app.get('/api/security/2fa/status', (req, res) => {
    const uid = String(req.query.uid || '').trim();
    if (!uid || !/^[a-zA-Z0-9_\-]{1,128}$/.test(uid)) {
      res.status(400).json({ error: 'INVALID_UID' });
      return;
    }
    const secDb = loadSecurityTwoFactorDb();
    const rec = secDb.enrollments[uid];
    if (!rec || !rec.enabled) {
      res.json({
        uid,
        enabled: false,
        phoneMasked: '',
        phoneCountryCode: '+20',
        deliveryProvider: 'server_otp',
        requireOnLogin: true,
        requireOnProfileEdit: true,
        backupCodesRemaining: 0,
        lastVerifiedAtMs: 0,
      });
      return;
    }
    res.json({
      uid: rec.uid,
      enabled: rec.enabled,
      phoneMasked: rec.phoneMasked,
      phoneCountryCode: rec.phoneCountryCode,
      deliveryProvider: rec.deliveryProvider,
      requireOnLogin: rec.requireOnLogin,
      requireOnProfileEdit: rec.requireOnProfileEdit,
      backupCodesRemaining: rec.backupCodeHashes.length,
      lastVerifiedAtMs: rec.lastVerifiedAtMs,
    });
  });

  app.post('/api/security/2fa/send-otp', async (req, res) => {
    const body = req.body || {};
    const uid = String(body.uid || '').trim();
    const rawPurpose = String(body.purpose || 'enroll').trim();
    const purpose = (
      ['enroll', 'login', 'profile_edit', 'disable'].includes(rawPurpose)
        ? rawPurpose
        : 'enroll'
    ) as ServerTwoFactorChallenge['purpose'];

    if (!uid || !/^[a-zA-Z0-9_\-]{1,128}$/.test(uid)) {
      res.status(400).json({ error: 'INVALID_UID' });
      return;
    }

    const secDb = loadSecurityTwoFactorDb();
    const existingRec = secDb.enrollments[uid];

    let targetPhoneE164 = String(body.phoneE164 || '').trim().replace(/\s+/g, '');
    if (purpose !== 'enroll' && existingRec?.enabled) {
      targetPhoneE164 = existingRec.phoneE164;
    }

    if (!/^\+[1-9][0-9]{7,14}$/.test(targetPhoneE164)) {
      res.status(400).json({
        error: 'INVALID_PHONE_E164',
        message: 'يرجى إدخال رقم هاتف دولي صحيح بصيغة E.164 (مثال: +201012345678).',
      });
      return;
    }

    const countryCode = extractCountryCode(targetPhoneE164, String(body.countryCode || ''));
    const otpCode = String(crypto.randomInt(100000, 1000000));
    const codeSalt = crypto.randomBytes(16).toString('hex');
    const codeHash = hashSecretValue(otpCode, codeSalt);
    const challengeId = `ch_${Date.now()}_${crypto.randomBytes(6).toString('hex')}`;

    const smsDispatch = await dispatchSmsMessage(targetPhoneE164, otpCode);
    const deliveryProvider: ServerTwoFactorChallenge['deliveryProvider'] = smsDispatch.sentViaTwilio
      ? 'twilio_sms'
      : 'server_otp';

    // Remove older pending challenges for the same UID & purpose
    for (const [key, ch] of Object.entries(secDb.challenges)) {
      if (ch.uid === uid && ch.purpose === purpose) {
        delete secDb.challenges[key];
      }
    }

    secDb.challenges[challengeId] = {
      challengeId,
      uid,
      purpose,
      targetPhoneE164,
      phoneCountryCode: countryCode,
      deliveryProvider,
      codeSalt,
      codeHash,
      expiresAtMs: Date.now() + 5 * 60 * 1000,
      attemptsLeft: 5,
      createdAtMs: Date.now(),
    };
    saveSecurityTwoFactorDb(secDb);

    res.json({
      ok: true,
      challengeId,
      purpose,
      phoneMasked: maskPhoneE164(targetPhoneE164),
      phoneCountryCode: countryCode,
      deliveryProvider,
      deliveryChannel: smsDispatch.sentViaTwilio ? 'twilio_sms' : 'sandbox_sms',
      expiresInSec: 300,
      ...(smsDispatch.sentViaTwilio ? {} : { sandboxCodePreview: otpCode }),
      ...(smsDispatch.providerError ? { gatewayNotice: smsDispatch.providerError } : {}),
    });
  });

  app.post('/api/security/2fa/verify-otp', (req, res) => {
    const body = req.body || {};
    const uid = String(body.uid || '').trim();
    const challengeId = String(body.challengeId || '').trim();
    const rawCode = String(body.code || '').trim();
    const useBackupCode = Boolean(body.useBackupCode);
    const requireOnLogin =
      typeof body.requireOnLogin === 'boolean' ? body.requireOnLogin : true;
    const requireOnProfileEdit =
      typeof body.requireOnProfileEdit === 'boolean' ? body.requireOnProfileEdit : true;

    if (!uid || !/^[a-zA-Z0-9_\-]{1,128}$/.test(uid)) {
      res.status(400).json({ error: 'INVALID_UID' });
      return;
    }

    const secDb = loadSecurityTwoFactorDb();
    const existingRec = secDb.enrollments[uid];
    const now = Date.now();
    let verifiedPurpose: ServerTwoFactorChallenge['purpose'] = (
      ['enroll', 'login', 'profile_edit', 'disable'].includes(String(body.purpose || ''))
        ? String(body.purpose)
        : 'login'
    ) as ServerTwoFactorChallenge['purpose'];

    let targetPhoneE164 = existingRec?.phoneE164 || '';
    let phoneCountryCode = existingRec?.phoneCountryCode || '+20';
    let deliveryProvider: ServerTwoFactorEnrollment['deliveryProvider'] =
      existingRec?.deliveryProvider || 'server_otp';
    let verifiedViaBackupCode = false;

    const cleanBackupCandidate = rawCode.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (useBackupCode || (cleanBackupCandidate.length === 8 && existingRec?.enabled)) {
      if (!existingRec || !existingRec.enabled || existingRec.backupCodeHashes.length === 0) {
        res.status(400).json({
          error: 'NO_BACKUP_CODES',
          message: 'لا توجد رموز استرداد متاحة لهذا الحساب.',
        });
        return;
      }
      const matchedIdx = existingRec.backupCodeHashes.findIndex((item) =>
        safeHashEquals(hashSecretValue(cleanBackupCandidate, item.salt), item.hash)
      );
      if (matchedIdx === -1) {
        res.status(401).json({
          error: 'INVALID_BACKUP_CODE',
          message: 'رمز الاسترداد الاحتياطي غير صحيح أو تم استخدامه مسبقاً.',
        });
        return;
      }
      existingRec.backupCodeHashes.splice(matchedIdx, 1);
      existingRec.lastVerifiedAtMs = now;
      existingRec.updatedAtMs = now;
      verifiedViaBackupCode = true;
    } else {
      const challenge = secDb.challenges[challengeId];
      if (!challenge || challenge.uid !== uid) {
        res.status(400).json({
          error: 'CHALLENGE_NOT_FOUND',
          message: 'انتهت صلاحية جلسة التحقق أو لم يتم العثور عليها. أعد إرسال رمز SMS.',
        });
        return;
      }
      if (challenge.expiresAtMs <= now) {
        delete secDb.challenges[challengeId];
        saveSecurityTwoFactorDb(secDb);
        res.status(410).json({
          error: 'OTP_EXPIRED',
          message: 'انتهت صلاحية رمز التحقق (5 دقائق). يرجى طلب رمز SMS جديد.',
        });
        return;
      }
      if (challenge.attemptsLeft <= 0) {
        delete secDb.challenges[challengeId];
        saveSecurityTwoFactorDb(secDb);
        res.status(429).json({
          error: 'TOO_MANY_ATTEMPTS',
          message: 'تم تجاوز الحد الأقصى لمحاولات الإدخال. أعد إرسال رمز جديد.',
        });
        return;
      }

      const cleanDigits = rawCode.replace(/\D/g, '');
      const candidateHash = hashSecretValue(cleanDigits, challenge.codeSalt);
      if (!safeHashEquals(candidateHash, challenge.codeHash)) {
        challenge.attemptsLeft -= 1;
        if (challenge.attemptsLeft <= 0) {
          delete secDb.challenges[challengeId];
        } else {
          secDb.challenges[challengeId] = challenge;
        }
        saveSecurityTwoFactorDb(secDb);
        res.status(401).json({
          error: 'INVALID_OTP',
          attemptsLeft: Math.max(0, challenge.attemptsLeft),
          message: `رمز التحقق غير صحيح. المحاولات المتبقية: ${Math.max(0, challenge.attemptsLeft)}`,
        });
        return;
      }

      verifiedPurpose = challenge.purpose;
      targetPhoneE164 = challenge.targetPhoneE164;
      phoneCountryCode = challenge.phoneCountryCode;
      deliveryProvider =
        body.firebaseMfaLinked === true ? 'firebase_mfa' : challenge.deliveryProvider;
      delete secDb.challenges[challengeId];
    }

    let generatedBackupCodes: string[] | undefined;

    if (verifiedPurpose === 'enroll') {
      const { plainCodes, hashedCodes } = generateBackupCodesSet();
      generatedBackupCodes = plainCodes;
      secDb.enrollments[uid] = {
        uid,
        enabled: true,
        phoneE164: targetPhoneE164,
        phoneMasked: maskPhoneE164(targetPhoneE164),
        phoneCountryCode,
        deliveryProvider,
        requireOnLogin,
        requireOnProfileEdit,
        backupCodeHashes: hashedCodes,
        lastVerifiedAtMs: now,
        createdAtMs: existingRec?.createdAtMs || now,
        updatedAtMs: now,
      };
    } else if (verifiedPurpose === 'disable') {
      delete secDb.enrollments[uid];
    } else if (existingRec) {
      existingRec.lastVerifiedAtMs = now;
      existingRec.updatedAtMs = now;
      secDb.enrollments[uid] = existingRec;
    }

    saveSecurityTwoFactorDb(secDb);

    const savedRec = secDb.enrollments[uid];
    const verificationToken = crypto
      .createHmac('sha256', SECURITY_2FA_DB_PATH)
      .update(`${uid}:${verifiedPurpose}:${now}`)
      .digest('hex');

    res.json({
      ok: true,
      verified: true,
      purpose: verifiedPurpose,
      verifiedViaBackupCode,
      verificationToken,
      status: savedRec
        ? {
            uid: savedRec.uid,
            enabled: savedRec.enabled,
            phoneMasked: savedRec.phoneMasked,
            phoneCountryCode: savedRec.phoneCountryCode,
            deliveryProvider: savedRec.deliveryProvider,
            requireOnLogin: savedRec.requireOnLogin,
            requireOnProfileEdit: savedRec.requireOnProfileEdit,
            backupCodesRemaining: savedRec.backupCodeHashes.length,
            lastVerifiedAtMs: savedRec.lastVerifiedAtMs,
          }
        : {
            uid,
            enabled: false,
            phoneMasked: '',
            phoneCountryCode: '+20',
            deliveryProvider: 'server_otp',
            requireOnLogin: true,
            requireOnProfileEdit: true,
            backupCodesRemaining: 0,
            lastVerifiedAtMs: now,
          },
      ...(generatedBackupCodes ? { backupCodes: generatedBackupCodes } : {}),
    });
  });

  app.post('/api/security/2fa/update-policy', (req, res) => {
    const body = req.body || {};
    const uid = String(body.uid || '').trim();
    if (!uid || !/^[a-zA-Z0-9_\-]{1,128}$/.test(uid)) {
      res.status(400).json({ error: 'INVALID_UID' });
      return;
    }
    const secDb = loadSecurityTwoFactorDb();
    const rec = secDb.enrollments[uid];
    if (!rec || !rec.enabled) {
      res.status(404).json({ error: 'TWO_FACTOR_NOT_ENROLLED' });
      return;
    }

    if (typeof body.requireOnLogin === 'boolean') {
      rec.requireOnLogin = body.requireOnLogin;
    }
    if (typeof body.requireOnProfileEdit === 'boolean') {
      rec.requireOnProfileEdit = body.requireOnProfileEdit;
    }

    let regeneratedBackupCodes: string[] | undefined;
    if (body.regenerateBackupCodes === true) {
      const { plainCodes, hashedCodes } = generateBackupCodesSet();
      rec.backupCodeHashes = hashedCodes;
      regeneratedBackupCodes = plainCodes;
    }

    rec.updatedAtMs = Date.now();
    secDb.enrollments[uid] = rec;
    saveSecurityTwoFactorDb(secDb);

    res.json({
      ok: true,
      status: {
        uid: rec.uid,
        enabled: rec.enabled,
        phoneMasked: rec.phoneMasked,
        phoneCountryCode: rec.phoneCountryCode,
        deliveryProvider: rec.deliveryProvider,
        requireOnLogin: rec.requireOnLogin,
        requireOnProfileEdit: rec.requireOnProfileEdit,
        backupCodesRemaining: rec.backupCodeHashes.length,
        lastVerifiedAtMs: rec.lastVerifiedAtMs,
      },
      ...(regeneratedBackupCodes ? { backupCodes: regeneratedBackupCodes } : {}),
    });
  });

  // ============================================================================
  // YOUTUBE MUSIC TRENDING CHARTS, SEARCH & AUDIO PREVIEW RESOLUTION
  // ============================================================================
  interface YTMusicTrackEntry {
    videoId: string;
    title: string;
    artist: string;
    durationLabel: string;
    artworkUrl: string;
    url: string;
    audioResolved: boolean;
    source: 'internet';
    category: 'trending';
    regionTag: 'eg' | 'global';
    rank: number;
  }

  const ytResolvedAudioCache = new Map<string, { url: string; ts: number }>();
  const ytTrendingCache = new Map<string, { tracks: YTMusicTrackEntry[]; ts: number }>();
  const YT_TRENDING_TTL_MS = 20 * 60 * 1000;
  const YT_MUSIC_HEADERS = {
    'Content-Type': 'application/json',
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    Origin: 'https://music.youtube.com',
    Referer: 'https://music.youtube.com/',
  };

  function cleanTrackTitleForLookup(title: string, artist: string): { cleanTitle: string; firstArtist: string } {
    const cleanTitle = (title || '')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/official\s*(music\s*)?(video|audio|lyric|lyrics|hd|4k)/gi, ' ')
      .replace(/فيديو كليب|كليب|حصريا|حصرياً|توزيع.*$|كلمات.*$/gi, ' ')
      .replace(/[|•\-–—]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const firstArtist = (artist || '').split(/[&,،و]/)[0].trim();
    return { cleanTitle, firstArtist };
  }

  async function resolvePlayableAudioUrl(
    videoId: string,
    title: string,
    artist: string
  ): Promise<{ url: string; resolvedFromExternal: boolean }> {
    const cacheKey = videoId || `${title}__${artist}`;
    const cached = ytResolvedAudioCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < 60 * 60 * 1000) {
      return { url: cached.url, resolvedFromExternal: !cached.url.startsWith('/media/') };
    }

    const { cleanTitle, firstArtist } = cleanTrackTitleForLookup(title, artist);
    const shortTitle = cleanTitle.split(' ').slice(0, 4).join(' ');
    const queries = Array.from(
      new Set(
        [
          `${cleanTitle} ${firstArtist}`.trim(),
          cleanTitle,
          firstArtist && shortTitle ? `${firstArtist} ${shortTitle}`.trim() : '',
          shortTitle,
        ].filter(Boolean)
      )
    );

    for (const q of queries) {
      try {
        const itRes = await fetch(
          `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=1`,
          { signal: AbortSignal.timeout(4500) }
        );
        if (itRes.ok) {
          const itData = (await itRes.json()) as { results?: Array<{ previewUrl?: string }> };
          const previewUrl = itData?.results?.[0]?.previewUrl;
          if (previewUrl) {
            ytResolvedAudioCache.set(cacheKey, { url: previewUrl, ts: Date.now() });
            return { url: previewUrl, resolvedFromExternal: true };
          }
        }
      } catch {
        // try next source
      }

      try {
        const dzRes = await fetch(
          `https://api.deezer.com/search?q=${encodeURIComponent(q)}&limit=1`,
          { signal: AbortSignal.timeout(4500) }
        );
        if (dzRes.ok) {
          const dzData = (await dzRes.json()) as { data?: Array<{ preview?: string }> };
          const preview = dzData?.data?.[0]?.preview;
          if (preview) {
            ytResolvedAudioCache.set(cacheKey, { url: preview, ts: Date.now() });
            return { url: preview, resolvedFromExternal: true };
          }
        }
      } catch {
        // try next query
      }
    }

    const fallbackUrl = '/media/sound_upbeat_vibes.mp3';
    ytResolvedAudioCache.set(cacheKey, { url: fallbackUrl, ts: Date.now() });
    return { url: fallbackUrl, resolvedFromExternal: false };
  }

  function extractYtMusicTracksFromPayload(
    payload: unknown,
    regionTag: 'eg' | 'global'
  ): YTMusicTrackEntry[] {
    const out: YTMusicTrackEntry[] = [];
    const seenIds = new Set<string>();

    const walk = (node: unknown) => {
      if (!node || typeof node !== 'object') return;
      const obj = node as Record<string, unknown>;

      if (obj.musicResponsiveListItemRenderer && typeof obj.musicResponsiveListItemRenderer === 'object') {
        const it = obj.musicResponsiveListItemRenderer as Record<string, unknown>;
        const playlistItemData = it.playlistItemData as { videoId?: string } | undefined;
        const overlayNav = (
          it.overlay as {
            musicItemThumbnailOverlayRenderer?: {
              content?: {
                musicPlayButtonRenderer?: {
                  playNavigationEndpoint?: { watchEndpoint?: { videoId?: string } };
                };
              };
            };
          }
        )?.musicItemThumbnailOverlayRenderer?.content?.musicPlayButtonRenderer?.playNavigationEndpoint
          ?.watchEndpoint?.videoId;

        const videoId = playlistItemData?.videoId || overlayNav || '';
        if (videoId && !seenIds.has(videoId)) {
          const flexCols = Array.isArray(it.flexColumns) ? it.flexColumns : [];
          const colTexts = flexCols
            .map((col) => {
              const r = (
                col as {
                  musicResponsiveListItemFlexColumnRenderer?: {
                    text?: { runs?: Array<{ text?: string }> };
                  };
                }
              )?.musicResponsiveListItemFlexColumnRenderer?.text?.runs;
              return Array.isArray(r) ? r.map((x) => x.text || '').join('').trim() : '';
            })
            .filter(Boolean);

          const fixedCols = Array.isArray(it.fixedColumns) ? it.fixedColumns : [];
          const fixedTexts = fixedCols
            .map((col) => {
              const r = (
                col as {
                  musicResponsiveListItemFixedColumnRenderer?: {
                    text?: { runs?: Array<{ text?: string }> };
                  };
                }
              )?.musicResponsiveListItemFixedColumnRenderer?.text?.runs;
              return Array.isArray(r) ? r.map((x) => x.text || '').join('').trim() : '';
            })
            .filter(Boolean);

          const thumbs = (
            it.thumbnail as {
              musicThumbnailRenderer?: { thumbnail?: { thumbnails?: Array<{ url?: string }> } };
            }
          )?.musicThumbnailRenderer?.thumbnail?.thumbnails;
          const rawThumb =
            Array.isArray(thumbs) && thumbs.length > 0
              ? thumbs[thumbs.length - 1]?.url || ''
              : `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

          const title = colTexts[0] || '';
          const rawArtistLine = colTexts[1] || 'YouTube Music';
          // Strip view/duration suffixes like " • 1.2M views" or " • 3:21"
          const artistParts = rawArtistLine
            .split('•')
            .map((p) => p.trim())
            .filter((p) => p && !/^\d+:\d{2}$/.test(p) && !/مشاهدة|views|plays/i.test(p));
          const artist = artistParts.slice(0, 2).join(' · ') || rawArtistLine;
          const durationMatch =
            fixedTexts.find((t) => /^\d+:\d{2}(:\d{2})?$/.test(t)) ||
            rawArtistLine.match(/\b(\d+:\d{2})\b/)?.[1] ||
            '3:00';

          if (title) {
            seenIds.add(videoId);
            const cachedAudio = ytResolvedAudioCache.get(videoId);
            out.push({
              videoId,
              title,
              artist,
              durationLabel: durationMatch,
              artworkUrl: rawThumb || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
              url: cachedAudio?.url || '',
              audioResolved: Boolean(cachedAudio?.url),
              source: 'internet',
              category: 'trending',
              regionTag,
              rank: out.length + 1,
            });
          }
        }
      }

      if (Array.isArray(node)) {
        node.forEach(walk);
      } else {
        Object.values(obj).forEach(walk);
      }
    };

    walk(payload);
    return out;
  }

  async function fetchYtMusicChartTracks(region: 'EG' | 'ZZ'): Promise<YTMusicTrackEntry[]> {
    const gl = region === 'ZZ' ? 'US' : region;
    const chartRes = await fetch('https://music.youtube.com/youtubei/v1/browse?prettyPrint=false', {
      method: 'POST',
      headers: YT_MUSIC_HEADERS,
      signal: AbortSignal.timeout(7500),
      body: JSON.stringify({
        context: {
          client: {
            clientName: 'WEB_REMIX',
            clientVersion: '1.20240501.01.00',
            hl: 'ar',
            gl,
          },
        },
        browseId: 'FEmusic_charts',
        formData: { selectedValues: [region] },
      }),
    });
    if (!chartRes.ok) return [];
    const chartData = await chartRes.json();

    const playlistIds: string[] = [];
    const walkPlaylists = (node: unknown) => {
      if (!node || typeof node !== 'object') return;
      const obj = node as Record<string, unknown>;
      const browseId = (
        obj.musicTwoRowItemRenderer as {
          navigationEndpoint?: { browseEndpoint?: { browseId?: string } };
        }
      )?.navigationEndpoint?.browseEndpoint?.browseId;
      if (browseId && browseId.startsWith('VL') && !playlistIds.includes(browseId)) {
        playlistIds.push(browseId);
      }
      if (Array.isArray(node)) node.forEach(walkPlaylists);
      else Object.values(obj).forEach(walkPlaylists);
    };
    walkPlaylists(chartData);

    // Fetch discovered chart playlists (Top 20 Trending, Top Daily, Top 100)
    const targetPlaylists = playlistIds.slice(0, 3);
    const playlistPayloads = await Promise.all(
      targetPlaylists.map((browseId) =>
        fetch('https://music.youtube.com/youtubei/v1/browse?prettyPrint=false', {
          method: 'POST',
          headers: YT_MUSIC_HEADERS,
          signal: AbortSignal.timeout(7500),
          body: JSON.stringify({
            context: {
              client: {
                clientName: 'WEB_REMIX',
                clientVersion: '1.20240501.01.00',
                hl: 'ar',
                gl,
              },
            },
            browseId,
          }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
      )
    );

    const combined: YTMusicTrackEntry[] = [];
    const seen = new Set<string>();
    const regionTag: 'eg' | 'global' = region === 'EG' ? 'eg' : 'global';

    for (const payload of playlistPayloads) {
      if (!payload) continue;
      const extracted = extractYtMusicTracksFromPayload(payload, regionTag);
      for (const tr of extracted) {
        if (!seen.has(tr.videoId)) {
          seen.add(tr.videoId);
          combined.push({ ...tr, rank: combined.length + 1 });
        }
      }
    }
    return combined;
  }

  app.get('/api/music/youtube-trending', async (req, res) => {
    const regionParam = String(req.query.region || 'all').toLowerCase();
    const cacheKey = regionParam === 'eg' ? 'eg' : regionParam === 'global' ? 'global' : 'all';
    const cached = ytTrendingCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < YT_TRENDING_TTL_MS && cached.tracks.length > 0) {
      res.json({ ok: true, cached: true, total: cached.tracks.length, tracks: cached.tracks });
      return;
    }

    try {
      const [egTracks, globalTracks] = await Promise.all([
        cacheKey === 'global' ? Promise.resolve([]) : fetchYtMusicChartTracks('EG').catch(() => []),
        cacheKey === 'eg' ? Promise.resolve([]) : fetchYtMusicChartTracks('ZZ').catch(() => []),
      ]);

      const merged: YTMusicTrackEntry[] = [];
      const seenIds = new Set<string>();
      for (const tr of [...egTracks, ...globalTracks]) {
        if (!seenIds.has(tr.videoId)) {
          seenIds.add(tr.videoId);
          merged.push({ ...tr, rank: merged.length + 1 });
        }
      }

      // Pre-resolve playable audio URLs for the top 20 trending songs in parallel
      const topToResolve = merged.slice(0, 20);
      await Promise.all(
        topToResolve.map(async (tr) => {
          if (!tr.url) {
            const resolved = await resolvePlayableAudioUrl(tr.videoId, tr.title, tr.artist);
            tr.url = resolved.url;
            tr.audioResolved = true;
          }
        })
      );

      if (merged.length > 0) {
        ytTrendingCache.set(cacheKey, { tracks: merged, ts: Date.now() });
      }

      res.json({ ok: true, cached: false, total: merged.length, tracks: merged });
    } catch (err) {
      console.error('YouTube Music trending error:', err);
      res.status(502).json({ ok: false, tracks: [], error: 'YOUTUBE_MUSIC_UNAVAILABLE' });
    }
  });

  app.get('/api/music/resolve-audio', async (req, res) => {
    const videoId = String(req.query.videoId || '').trim();
    const title = String(req.query.title || '').trim();
    const artist = String(req.query.artist || '').trim();
    if (!title && !videoId) {
      res.status(400).json({ ok: false, error: 'MISSING_QUERY' });
      return;
    }
    const resolved = await resolvePlayableAudioUrl(videoId, title, artist);
    res.json({ ok: true, url: resolved.url, resolvedFromExternal: resolved.resolvedFromExternal });
  });

  app.get('/api/music/youtube-search', async (req, res) => {
    const q = String(req.query.q || '').trim();
    if (!q) {
      res.json({ ok: true, tracks: [] });
      return;
    }
    try {
      const ytSearchRes = await fetch('https://music.youtube.com/youtubei/v1/search?prettyPrint=false', {
        method: 'POST',
        headers: YT_MUSIC_HEADERS,
        signal: AbortSignal.timeout(7000),
        body: JSON.stringify({
          context: {
            client: {
              clientName: 'WEB_REMIX',
              clientVersion: '1.20240501.01.00',
              hl: 'ar',
              gl: 'EG',
            },
          },
          query: q,
          params: 'EgWKAQIIAWoKEAoQBRAKEAMQBA%3D%3D',
        }),
      });
      const ytJson = ytSearchRes.ok ? await ytSearchRes.json() : null;
      const tracks = ytJson ? extractYtMusicTracksFromPayload(ytJson, 'eg').slice(0, 15) : [];

      await Promise.all(
        tracks.slice(0, 8).map(async (tr) => {
          if (!tr.url) {
            const resolved = await resolvePlayableAudioUrl(tr.videoId, tr.title, tr.artist);
            tr.url = resolved.url;
            tr.audioResolved = true;
          }
        })
      );

      res.json({ ok: true, tracks });
    } catch {
      res.json({ ok: false, tracks: [] });
    }
  });

  // ============================================================================
  // GOOGLE PLAY CONSOLE & SEARCH CONSOLE PUBLISHING SUITE
  // ============================================================================
  const DEFAULT_PLAY_PACKAGE = 'app.feedback.social';
  const DEFAULT_PLACEHOLDER_SHA256 =
    '00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00:00';
  const ASSETLINKS_FILE_PATH = path.join(__dirname, 'public', '.well-known', 'assetlinks.json');

  function getEffectivePlayConfig(dbData: PersistedDirectoryData): ServerPlayConsoleConfig {
    let packageName = dbData.playConsoleConfig?.packageName || '';
    let sha256Fingerprints = Array.isArray(dbData.playConsoleConfig?.sha256Fingerprints)
      ? dbData.playConsoleConfig!.sha256Fingerprints.filter(Boolean)
      : [];
    const contactEmail = dbData.playConsoleConfig?.contactEmail || 'mk1137178@gmail.com';
    const playStoreUrl = dbData.playConsoleConfig?.playStoreUrl || '';
    const updatedAtMs = dbData.playConsoleConfig?.updatedAtMs || Date.now();

    if (!packageName || sha256Fingerprints.length === 0) {
      try {
        if (fs.existsSync(ASSETLINKS_FILE_PATH)) {
          const parsed = JSON.parse(fs.readFileSync(ASSETLINKS_FILE_PATH, 'utf-8'));
          const first = Array.isArray(parsed) ? parsed[0] : null;
          if (!packageName && first?.target?.package_name) {
            packageName = String(first.target.package_name);
          }
          if (
            sha256Fingerprints.length === 0 &&
            Array.isArray(first?.target?.sha256_cert_fingerprints)
          ) {
            sha256Fingerprints = first.target.sha256_cert_fingerprints
              .map((s: unknown) => String(s || '').trim().toUpperCase())
              .filter(Boolean);
          }
        }
      } catch {
        // Ignore parse failure
      }
    }

    return {
      packageName: packageName || DEFAULT_PLAY_PACKAGE,
      sha256Fingerprints:
        sha256Fingerprints.length > 0 ? sha256Fingerprints : [DEFAULT_PLACEHOLDER_SHA256],
      contactEmail,
      playStoreUrl,
      updatedAtMs,
    };
  }

  function buildAssetLinksPayload(cfg: ServerPlayConsoleConfig) {
    return [
      {
        relation: ['delegate_permission/common.handle_all_urls'],
        target: {
          namespace: 'android_app',
          package_name: cfg.packageName,
          sha256_cert_fingerprints: cfg.sha256Fingerprints,
        },
      },
    ];
  }

  function escapeHtml(raw: string): string {
    return raw
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const WEB_APP_MANIFEST_PAYLOAD = {
    id: '/',
    name: 'feedback',
    short_name: 'feedback',
    description:
      'feedback – منصة التواصل الاجتماعي الرسمية للمنشورات والريلز ومشاهدة الأفلام والمسلسلات والمتجر والمحادثات المباشرة.',
    theme_color: '#1c1e21',
    background_color: '#1c1e21',
    display: 'standalone',
    orientation: 'portrait',
    start_url: '/',
    scope: '/',
    dir: 'rtl',
    lang: 'ar',
    categories: ['social', 'entertainment'],
    prefer_related_applications: false,
    icons: [
      {
        src: '/pwa-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/pwa-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };

  app.get(['/manifest.webmanifest', '/manifest.json'], (_req, res) => {
    res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.send(JSON.stringify(WEB_APP_MANIFEST_PAYLOAD, null, 2));
  });

  app.get('/.well-known/assetlinks.json', (_req, res) => {
    const cfg = getEffectivePlayConfig(loadDatabase());
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.send(JSON.stringify(buildAssetLinksPayload(cfg), null, 2));
  });

  app.get('/api/play-console/config', (_req, res) => {
    const dbData = loadDatabase();
    const config = getEffectivePlayConfig(dbData);
    res.json({ ok: true, config, assetLinks: buildAssetLinksPayload(config) });
  });

  app.post('/api/play-console/config', (req, res) => {
    const body = req.body || {};
    const rawPkg = String(body.packageName || '').trim();
    const rawEmail = String(body.contactEmail || 'mk1137178@gmail.com').trim();
    const rawStoreUrl = String(body.playStoreUrl || '').trim();
    const rawShaInput = Array.isArray(body.sha256Fingerprints)
      ? body.sha256Fingerprints.join('\n')
      : String(body.sha256Fingerprints || '');

    if (!/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(rawPkg)) {
      res.status(400).json({
        ok: false,
        error: 'صيغة معرّف الحزمة (Package Name) غير صحيحة. مثال: app.feedback.social',
      });
      return;
    }

    const parsedFingerprints = rawShaInput
      .split(/[\n,;]+/)
      .map((s: string) => s.trim().toUpperCase())
      .filter(Boolean);

    const shaRegex = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;
    const invalidSha = parsedFingerprints.find((fp: string) => !shaRegex.test(fp));
    if (invalidSha) {
      res.status(400).json({
        ok: false,
        error:
          'صيغة بصمة SHA-256 غير صحيحة. يجب أن تتكون من 32 بايت مفصولة بنقطتين (مثال: AA:BB:CC:...)',
      });
      return;
    }

    const dbData = loadDatabase();
    const updatedConfig: ServerPlayConsoleConfig = {
      packageName: rawPkg,
      sha256Fingerprints:
        parsedFingerprints.length > 0 ? parsedFingerprints : [DEFAULT_PLACEHOLDER_SHA256],
      contactEmail: rawEmail || 'mk1137178@gmail.com',
      playStoreUrl: rawStoreUrl,
      updatedAtMs: Date.now(),
    };
    dbData.playConsoleConfig = updatedConfig;
    saveDatabase(dbData);

    const payload = buildAssetLinksPayload(updatedConfig);
    try {
      fs.mkdirSync(path.dirname(ASSETLINKS_FILE_PATH), { recursive: true });
      fs.writeFileSync(ASSETLINKS_FILE_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf-8');
    } catch {
      // Ignore file sync error if read-only
    }

    res.json({ ok: true, config: updatedConfig, assetLinks: payload });
  });

  app.get('/api/play-console/readiness', (_req, res) => {
    const dbData = loadDatabase();
    const config = getEffectivePlayConfig(dbData);
    const hasIcon192 = fs.existsSync(path.join(__dirname, 'public', 'pwa-192x192.png'));
    const hasIcon512 = fs.existsSync(path.join(__dirname, 'public', 'pwa-512x512.png'));
    const hasIconMaskable = fs.existsSync(
      path.join(__dirname, 'public', 'pwa-maskable-512x512.png')
    );
    const hasAppleIcon = fs.existsSync(path.join(__dirname, 'public', 'apple-touch-icon.png'));
    const hasSitemap = fs.existsSync(path.join(__dirname, 'public', 'sitemap.xml'));
    const hasRobots = fs.existsSync(path.join(__dirname, 'public', 'robots.txt'));
    const hasRealSha256 = config.sha256Fingerprints.some(
      (fp) => fp && fp !== DEFAULT_PLACEHOLDER_SHA256
    );
    const hasValidPackage = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(config.packageName);

    res.json({
      ok: true,
      config,
      checks: {
        manifestReady: true,
        iconsReady: hasIcon192 && hasIcon512 && hasIconMaskable && hasAppleIcon,
        privacyPolicyReady: true,
        accountDeletionReady: true,
        sitemapReady: hasSitemap && hasRobots,
        assetLinksReady: hasValidPackage,
        sha256Configured: hasRealSha256,
      },
    });
  });

  app.post('/api/play-console/deletion-request', (req, res) => {
    const body = req.body || {};
    const identifier = String(body.identifier || '').trim();
    const reason = String(body.reason || '').trim();
    if (!identifier) {
      res.status(400).json({ ok: false, error: 'يرجى إدخال رقم الهاتف أو البريد الإلكتروني للحساب.' });
      return;
    }
    const dbData = loadDatabase();
    const requests = Array.isArray(dbData.deletionRequests) ? dbData.deletionRequests : [];
    const entry: ServerAccountDeletionRequest = {
      id: `del_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      identifier,
      reason,
      createdAtMs: Date.now(),
    };
    requests.unshift(entry);
    dbData.deletionRequests = requests.slice(0, 200);
    saveDatabase(dbData);
    res.json({ ok: true, request: entry });
  });

  app.get(['/privacy-policy', '/privacy.html'], (_req, res) => {
    const cfg = getEffectivePlayConfig(loadDatabase());
    const email = escapeHtml(cfg.contactEmail || 'mk1137178@gmail.com');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>سياسة الخصوصية – تطبيق feedback</title>
  <style>
    body{font-family:system-ui,-apple-system,'Cairo',sans-serif;background:#121316;color:#f1f5f9;margin:0;padding:24px;line-height:1.8}
    .card{max-width:780px;margin:0 auto;background:#1c1e21;border:1px solid #2e3238;border-radius:20px;padding:28px;box-shadow:0 20px 50px rgba(0,0,0,.4)}
    h1{margin:0 0 8px;color:#4599f6;font-size:26px}
    h2{color:#93c5fd;font-size:18px;margin-top:24px}
    p,li{color:#cbd5e1;font-size:15px}
    a{color:#60a5fa}
    .badge{display:inline-block;background:#1877f2;color:#fff;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:700;margin-bottom:12px}
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">feedback · سياسة الخصوصية الرسمية</span>
    <h1>سياسة الخصوصية لتطبيق feedback</h1>
    <p>آخر تحديث: نوفمبر 2026</p>
    <p>نحترم خصوصيتك في تطبيق <strong>feedback</strong> ونلتزم بحماية بياناتك الشخصية وفق معايير الأمان المعتمدة في متجر Google Play.</p>

    <h2>1. البيانات التي نجمعها</h2>
    <ul>
      <li>بيانات الحساب الأساسية التي تدخلها عند التسجيل (الاسم، اسم المستخدم، رقم الهاتف أو البريد الإلكتروني، الصورة الشخصية).</li>
      <li>المحتوى الذي تنشره طوعاً مثل المنشورات، الصور، القصص، مقاطع الريلز، قنوات قسم شاهد، والمنتجات في المتجر.</li>
      <li>بيانات التواصل داخل المحادثات والمكالمات والغرف الصوتية.</li>
    </ul>

    <h2>2. أذونات الجهاز المطلوبة</h2>
    <ul>
      <li><strong>الكاميرا والميكروفون:</strong> لالتقاط الصور والفيديو في القصص والريلز والمكالمات والغرف الصوتية فقط عندما تطلب ذلك.</li>
      <li><strong>الصور والملفات:</strong> لاختيار الصور أو مقاطع الفيديو التي ترغب في نشرها من جهازك.</li>
      <li><strong>الإشعارات:</strong> لإبلاغك بالرسائل والتفاعلات الجديدة.</li>
    </ul>

    <h2>3. استخدام البيانات وحمايتها</h2>
    <p>نستخدم البيانات لتشغيل المنصة وتحسين تجربة المستخدم وعرض المحتوى للأصدقاء حسب إعدادات الخصوصية التي تختارها. لا نقوم ببيع بياناتك الشخصية لأي أطراف ثالثة.</p>

    <h2>4. حذف الحساب والبيانات</h2>
    <p>يمكنك حذف حسابك وبياناتك في أي وقت من داخل إعدادات التطبيق أو عبر صفحة طلب حذف الحساب الرسمية: <a href="/account-deletion">صفحة حذف الحساب والبيانات</a>.</p>

    <h2>5. التواصل معنا</h2>
    <p>لأي استفسارات حول الخصوصية أو الأمان، يرجى التواصل عبر البريد الإلكتروني: <a href="mailto:${email}">${email}</a></p>
    <p style="margin-top:24px"><a href="/">← العودة إلى تطبيق feedback</a></p>
  </main>
</body>
</html>`);
  });

  app.get(['/account-deletion', '/delete-account.html'], (_req, res) => {
    const cfg = getEffectivePlayConfig(loadDatabase());
    const email = escapeHtml(cfg.contactEmail || 'mk1137178@gmail.com');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(`<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>حذف الحساب والبيانات – تطبيق feedback</title>
  <style>
    body{font-family:system-ui,-apple-system,'Cairo',sans-serif;background:#121316;color:#f1f5f9;margin:0;padding:24px;line-height:1.8}
    .card{max-width:720px;margin:0 auto;background:#1c1e21;border:1px solid #2e3238;border-radius:20px;padding:28px;box-shadow:0 20px 50px rgba(0,0,0,.4)}
    h1{margin:0 0 8px;color:#f87171;font-size:24px}
    h2{color:#93c5fd;font-size:17px;margin-top:20px}
    p,li{color:#cbd5e1;font-size:14px}
    input,textarea{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid #374151;background:#111315;color:#fff;margin-top:8px;font-size:14px}
    button{margin-top:14px;background:#dc2626;color:#fff;border:none;border-radius:12px;padding:12px 20px;font-weight:700;cursor:pointer;font-size:14px}
    .ok{margin-top:12px;padding:12px;border-radius:12px;background:#064e3b;color:#a7f3d0;display:none}
    a{color:#60a5fa}
  </style>
</head>
<body>
  <main class="card">
    <h1>طلب حذف الحساب والبيانات – feedback</h1>
    <p>تتيح لك منصة <strong>feedback</strong> حذف حسابك وكافة بياناتك الشخصية المرتبطة به بسهولة.</p>
    <h2>الطريقة الأولى: الحذف المباشر من داخل التطبيق</h2>
    <ol>
      <li>افتح تطبيق feedback وانتقل إلى <strong>القائمة &gt; الإعدادات والخصوصية</strong>.</li>
      <li>اختر <strong>حذف الحساب نهائياً</strong> وأكد العملية.</li>
    </ol>
    <h2>الطريقة الثانية: إرسال طلب حذف خارجي</h2>
    <p>أدخل رقم الهاتف أو البريد الإلكتروني المسجل ليتم حذف الحساب والمنشورات والرسائل نهائياً خلال مدة أقصاها 7 أيام:</p>
    <form id="delForm">
      <input id="identifier" type="text" required placeholder="رقم الهاتف أو البريد الإلكتروني المسجل" />
      <textarea id="reason" rows="3" placeholder="سبب الطلب (اختياري)"></textarea>
      <button type="submit">إرسال طلب حذف الحساب نهائياً</button>
    </form>
    <div id="okMsg" class="ok">تم استلام طلب حذف الحساب بنجاح وسيتم التنفيذ والمراجعة عبر البريد ${email}.</div>
    <p style="margin-top:20px">للدعم: <a href="mailto:${email}">${email}</a> · <a href="/">العودة للتطبيق</a></p>
  </main>
  <script>
    document.getElementById('delForm').addEventListener('submit', async function(e){
      e.preventDefault();
      const identifier = document.getElementById('identifier').value.trim();
      const reason = document.getElementById('reason').value.trim();
      const res = await fetch('/api/play-console/deletion-request', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ identifier, reason })
      });
      if(res.ok){
        document.getElementById('okMsg').style.display = 'block';
        document.getElementById('delForm').reset();
      }
    });
  </script>
</body>
</html>`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').trim();
    const isLocalOrPreview =
      !rawHost ||
      rawHost.includes('localhost') ||
      rawHost.includes('127.0.0.1') ||
      rawHost.includes('0.0.0.0') ||
      rawHost.includes('ais-dev-') ||
      rawHost.includes('ais-pre-');
    const baseUrl = isLocalOrPreview
      ? 'https://untitled-5466.ai.studio'
      : `https://${rawHost.split(',')[0].trim()}`;

    const todayIso = new Date().toISOString().slice(0, 10);
    const dbData = loadDatabase();

    interface SitemapEntry {
      path: string;
      changefreq: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly';
      priority: string;
      lastmod: string;
    }

    const entries: SitemapEntry[] = [
      { path: '/', changefreq: 'hourly', priority: '1.0', lastmod: todayIso },
      { path: '/feed', changefreq: 'hourly', priority: '0.9', lastmod: todayIso },
      { path: '/watch', changefreq: 'daily', priority: '0.9', lastmod: todayIso },
      { path: '/reels', changefreq: 'hourly', priority: '0.9', lastmod: todayIso },
      { path: '/live', changefreq: 'hourly', priority: '0.8', lastmod: todayIso },
      { path: '/groups-pages', changefreq: 'daily', priority: '0.9', lastmod: todayIso },
      { path: '/marketplace', changefreq: 'daily', priority: '0.8', lastmod: todayIso },
      { path: '/friends', changefreq: 'daily', priority: '0.7', lastmod: todayIso },
      { path: '/search', changefreq: 'daily', priority: '0.7', lastmod: todayIso },
      // Public groups
      { path: '/group/grp_1', changefreq: 'daily', priority: '0.8', lastmod: todayIso },
      { path: '/group/grp_3', changefreq: 'daily', priority: '0.8', lastmod: todayIso },
      // Public pages
      { path: '/page/official_feedback_page', changefreq: 'daily', priority: '0.9', lastmod: todayIso },
      { path: '/page/pg_1', changefreq: 'daily', priority: '0.8', lastmod: todayIso },
      { path: '/page/pg_2', changefreq: 'daily', priority: '0.8', lastmod: todayIso },
      { path: '/page/pg_3', changefreq: 'daily', priority: '0.8', lastmod: todayIso },
      // Public legal & install pages
      { path: '/install.html', changefreq: 'weekly', priority: '0.8', lastmod: todayIso },
      { path: '/privacy-policy', changefreq: 'monthly', priority: '0.6', lastmod: todayIso },
      { path: '/account-deletion', changefreq: 'monthly', priority: '0.5', lastmod: todayIso },
      { path: '/settings/help', changefreq: 'monthly', priority: '0.5', lastmod: todayIso },
    ];

    const seenPaths = new Set(entries.map((e) => e.path));

    // Dynamically include any additional public groups/pages referenced in active posts
    for (const post of dbData.posts) {
      if (post.status && post.status !== 'active') continue;
      const postDate = post.createdAtMs
        ? new Date(post.createdAtMs).toISOString().slice(0, 10)
        : todayIso;
      if (post.groupId && post.groupId !== 'grp_2') {
        const p = `/group/${encodeURIComponent(post.groupId)}`;
        if (!seenPaths.has(p)) {
          seenPaths.add(p);
          entries.push({ path: p, changefreq: 'daily', priority: '0.7', lastmod: postDate });
        }
      }
      if (post.pageId) {
        const p = `/page/${encodeURIComponent(post.pageId)}`;
        if (!seenPaths.has(p)) {
          seenPaths.add(p);
          entries.push({ path: p, changefreq: 'daily', priority: '0.7', lastmod: postDate });
        }
      }
    }

    // Dynamically include public user profile pages
    for (const user of dbData.users) {
      if (user.visibility === 'public' && user.handle) {
        const p = `/user/${encodeURIComponent(user.handle)}`;
        if (!seenPaths.has(p)) {
          seenPaths.add(p);
          const uDate = user.updatedAtMs
            ? new Date(user.updatedAtMs).toISOString().slice(0, 10)
            : todayIso;
          entries.push({ path: p, changefreq: 'weekly', priority: '0.6', lastmod: uDate });
        }
      }
    }

    const xmlRows = entries
      .map(
        (item) => `  <url>
    <loc>${escapeHtml(`${baseUrl}${item.path}`)}</loc>
    <lastmod>${item.lastmod}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`
      )
      .join('\n');

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlRows}
</urlset>
`);
  });

  app.get(/^\/(google[a-zA-Z0-9_-]+\.html)$/, (req, res, next) => {
    const fileName = path.basename(req.path);
    const filePath = path.join(__dirname, 'public', fileName);
    if (fs.existsSync(filePath)) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(filePath);
      return;
    }
    next();
  });

  const httpServer = (await import('http')).createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      '/src/assets/images',
      express.static(path.join(__dirname, 'src', 'assets', 'images'))
    );
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
