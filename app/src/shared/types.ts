import type { NewSkill, PluginInfo, PluginResult, SkillRef, StarterRef } from './plugins'
import type { ApprovalAnswer, ApprovalRequest, Attachment, ChatSummary, FolderCheck, LiveSummary, LiveTurn, ModelRow, Project, ProjectInput, Step, StoredMessage, UserSettings } from './agent'

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string }

export type ModelSummary = { id: string; name: string; sizeGB: number; estTokPerSec: number; blurb: string }

/** A row in the "choose a different model" list. */
export type ModelOption = ModelSummary & {
  description: string
  recommended: boolean
  available: boolean
  /** why it can't be picked: too big for memory, or too slow on this computer */
  reason?: 'memory' | 'slow'
  needsDiskGB: number
}

/** may Wainscot use Calendar and Mail: granted, denied, notDetermined (not asked yet), notRunning (Mail isn't open), unavailable */
export type MacAccess = { calendar: string; mail: string }
/** Google or Microsoft sign-in for calendar and email: what can be signed in to, and who is */
export type AccountsState = { available: ('google' | 'microsoft')[]; current: { provider: 'google' | 'microsoft'; email: string } | null }

/** Wainscot's eyes: the small model that looks at images. off: not downloaded yet (it comes after the main model) */
export type VisionState =
  | { phase: 'off' }
  | { phase: 'downloading'; progress: number }
  | { phase: 'ready'; name: string; sizeGB: number }
  | { phase: 'error'; message: string }

export type StorageUsage = { modelsGB: number; chatModelsGB: number; imageSupportGB: number; voiceModelsGB: number; filesGB: number; codeToolsGB: number }

export type SetupState =
  /** firstRun: no model set up yet, so this is onboarding (not a normal start); unknown until the app has asked */
  | { phase: 'probing'; firstRun?: boolean }
  /** computer: what the pick is based on, e.g. "Apple M3 Pro · 36 GB memory". starter: a small model fetched first so chat opens in minutes */
  /** downloadsDir: where downloads go, when it can be changed (Windows, Linux) */
  | { phase: 'choose'; recommended: ModelSummary; models: ModelOption[]; liteMode: boolean; needsDiskGB: number; computer: string; starter?: ModelSummary; downloadsDir?: string }
  /** starter: set while the small model downloads. initialUpgrade: the first full model is downloading while chat runs on the starter */
  | { phase: 'downloading'; target: ModelSummary; progress: number; etaSec: number; chatReady: boolean; note?: string; starter?: ModelSummary; initialUpgrade?: boolean }
  | { phase: 'ready'; model: ModelSummary; liteMode: boolean; note?: string; canRetry?: boolean }
  | { phase: 'error'; message: string }

export interface HobApi {
  platform: string
  /** test mode: canned model, search and dictation */
  fake: boolean
  copy(text: string): Promise<void>
  /** real paths of files dropped on the window */
  pathsForFiles(files: File[]): string[]
  /** URL that shows a local file (chat folders and project or chat folders only) */
  fileUrl(path: string): string
  setup: {
    getState(): Promise<SetupState>
    confirm(modelId?: string): Promise<void>
    retry(): Promise<void>
    /** choose screen, Windows and Linux: pick the folder downloads go to */
    pickDownloads(): Promise<void>
    onState(cb: (s: SetupState) => void): () => void
  }
  chats: {
    list(): Promise<ChatSummary[]>
    /** title matches first, then chats that mention it (with a snippet) */
    search(query: string): Promise<(ChatSummary & { snippet?: string })[]>
    /** live: its reply still being written, if any */
    get(id: string): Promise<{ chat: ChatSummary; messages: StoredMessage[]; live?: LiveTurn } | null>
    /** projectId: start it in that project */
    create(projectId?: string | null): Promise<ChatSummary>
    /** a blank name is ignored */
    rename(id: string, title: string): Promise<void>
    pin(id: string, pinned: boolean): Promise<void>
    /** saves it as a Markdown file where the person picks; the path, or null if they cancel */
    save(id: string): Promise<string | null>
    remove(id: string): Promise<void>
    /** keep the chat's first n messages, removing the rest; false while a reply is being written */
    keep(id: string, n: number): Promise<boolean>
    /** every chat, gone from Wainscot; their files stay */
    removeAll(): Promise<void>
    onChanged(cb: () => void): () => void
  }
  files: {
    /** copy into the chat folder */
    add(chatId: string, paths: string[]): Promise<Attachment[] | { error: 'too-big'; gb: number } | { error: 'already-here'; message: string }>
    /** a pasted image, saved into the chat folder and attached */
    paste(chatId: string, bytes: Uint8Array, type: string): Promise<Attachment[]>
    pick(): Promise<string[]>
    open(path: string): Promise<void>
    show(path: string): Promise<void>
    /** save a PNG (data URL) where the person picks; null if they cancel */
    saveImage(dataUrl: string, name: string): Promise<string | null>
  }
  projects: {
    list(): Promise<Project[]>
    create(p: ProjectInput): Promise<Project | { error: string }>
    update(id: string, p: ProjectInput): Promise<Project | { error: string }>
    /** its chats stay, outside any project; files aren't touched */
    remove(id: string): Promise<void>
    /** the folder picker; each folder says why Wainscot can't use it, if it can't */
    pickFolders(): Promise<FolderCheck[]>
    checkFolders(paths: string[]): Promise<FolderCheck[]>
    /** the main folder, in the file manager */
    /** folder: one of its folders; its main one when left out */
    open(id: string, folder?: string): Promise<void>
  }
  chat: {
    send(chatId: string, requestId: string, text: string, attachments: Attachment[]): Promise<StoredMessage>
    /** the user is looking at this chat (null: a new one): let the model read it ahead */
    warm(chatId: string | null, projectId: string | null, pending?: string[]): Promise<void>
    stop(requestId: string): Promise<void>
    /** thought = the model's hidden reasoning, shown only as a live preview */
    onToken(cb: (requestId: string, text: string, thought: boolean) => void): () => void
    onStep(cb: (requestId: string, step: Step) => void): () => void
    /** the reply streamed so far is being rewritten */
    onReset(cb: (requestId: string) => void): () => void
    onApproval(cb: (req: ApprovalRequest) => void): () => void
    /** a reply finished, also when its chat isn't open */
    onDone(cb: (requestId: string, reply: StoredMessage | null) => void): () => void
    /** chats with a reply being written */
    live(): Promise<LiveSummary[]>
    onLive(cb: (list: LiveSummary[]) => void): () => void
    /** a notification was clicked: show this chat */
    onOpen(cb: (chatId: string) => void): () => void
  }
  approval: { answer(id: string, answer: ApprovalAnswer): Promise<void> }
  /** Calendar & Mail through the Mac's own apps; null on other systems */
  mac: { access(): Promise<MacAccess | null>; ask(): Promise<MacAccess | null>; openAccounts(): Promise<void>; onChanged(cb: (access: MacAccess | null) => void): () => void }
  accounts: {
    get(): Promise<AccountsState>
    /** opens the provider's page in the browser; resolves once signed in */
    signIn(provider: 'google' | 'microsoft'): Promise<AccountsState>
    cancel(): Promise<void>
    signOut(): Promise<AccountsState>
    onChanged(cb: (s: AccountsState) => void): () => void
  }
  /** Wainscot's eyes (the image model) */
  vision: { getState(): Promise<VisionState>; onState(cb: (s: VisionState) => void): () => void; retry(): Promise<void> }
  /** failed: changes that couldn't be reversed (changed since, or too big to back up) */
  task: { undo(messageId: number): Promise<{ done: boolean; failed: number }> }
  settings: {
    get(): Promise<UserSettings>
    set(patch: Partial<UserSettings>): Promise<UserSettings>
    pickFilesDir(): Promise<string | null>
  }
  models: {
    list(): Promise<ModelRow[]>
    use(id: string): Promise<void>
    remove(id: string): Promise<boolean>
    /** stop the model download in progress; false when there's none */
    cancel(): Promise<boolean>
  }
  storage: {
    get(): Promise<StorageUsage>
    /** models, chats and settings deleted, the app too where it can be, then Wainscot quits */
    removeHob(): Promise<void>
  }
  plugins: {
    list(): Promise<PluginInfo[]>
    setEnabled(id: string, on: boolean): Promise<void>
    /** choose a plugin folder or .zip and copy it into Wainscot */
    add(): Promise<PluginResult | null>
    /** developers: use a folder in place, reloaded on change */
    link(): Promise<PluginResult | null>
    remove(id: string): Promise<void>
    show(id: string): Promise<void>
    setSetting(id: string, key: string, value: string): Promise<void>
    /** replace: editing an existing skill */
    saveSkill(s: NewSkill, replace?: boolean): Promise<PluginResult>
    getSkill(name: string): Promise<NewSkill | null>
    removeSkill(name: string): Promise<void>
    /** an MCP server from a URL, a command or a pasted config; then connect() it */
    connectApp(o: { name: string; command: string; env?: string }): Promise<PluginResult>
    /** add a dropped plugin folder, .zip or .mcpb (asks first if it runs its own program); null: the user said no */
    addFile(path: string): Promise<PluginResult | null>
    /** connect now; opens the browser when the app asks the user to sign in */
    connect(id: string): Promise<PluginResult>
    cancelConnect(id: string): Promise<void>
    signOut(id: string): Promise<void>
    /** pick folders or files for a setting */
    choosePath(kind: 'directory' | 'file', multiple: boolean): Promise<string[]>
    /** a plugin file opened from Finder was added (or failed) */
    onOpened(cb: (r: PluginResult) => void): () => void
    skills(): Promise<SkillRef[]>
    starters(): Promise<StarterRef[]>
    onChanged(cb: () => void): () => void
  }
  speech: {
    /** downloads the dictation model on first use; fake in tests */
    prepare(): Promise<{ modelBase: string } | { fake: true }>
    onProgress(cb: (fraction: number) => void): () => void
    /** asks the OS for the microphone if it never has; false if the user said no */
    mic(): Promise<boolean>
    openMicSettings(): Promise<void>
  }
}
