/**
 * Libellés internes de Socle (D-089), en français par défaut.
 * Une app les remplace, en tout ou en partie, par l'option `messages` de SocleProvider.
 */
export interface SocleMessages {
  /* Raccourcis, hors macOS (D-006) */
  keyShift: string;
  keyBackspace: string;
  keyDelete: string;
  keyEnter: string;
  /* AppShell */
  expandSidebar: string;
  collapseSidebar: string;
  back: string;
  forward: string;
  detailPanel: string;
  detail: string;
  closeDetail: string;
  detailWidth: string;
  sidebarWidth: string;
  /** Bouton de réglage de l'objet affiché, à côté de son nom (D-765). */
  pageSettings: (name: string) => string;
  expandDetail: string;
  more: string;
  /* Workspace (D-598) */
  showZone: (label: string) => string;
  resizeZone: (label: string) => string;
  newTab: string;
  closeZone: (label: string) => string;
  /* Boutons de fenêtre Windows (D-422) */
  minimizeWindow: string;
  maximizeWindow: string;
  restoreWindow: string;
  closeWindow: string;
  /* Sidebar */
  /** Bouton de recherche de la bande (D-760). */
  search: string;
  mainNavigation: string;
  expandItem: (label: string) => string;
  collapseItem: (label: string) => string;
  childCount: (n: number) => string;
  unreadCount: (n: number) => string;
  unread: string;
  toDo: string;
  succeeded: string;
  conversation: string;
  showMoreCount: (n: number) => string;
  showLess: string;
  actionsOn: (title: string) => string;
  account: string;
  footerNavigation: string;
  workspaces: string;
  workspaceLabel: string;
  workspaceSwitch: (name: string) => string;
  settings: string;
  opensInBrowser: string;
  readOnly: string;
  activity: string;
  /* Tabs */
  viewsOf: (page: string) => string;
  closeView: (label: string) => string;
  allViews: string;
  currentView: (label: string) => string;
  /* Drawer */
  detailEmpty: string;
  detailLoadErrorTitle: string;
  detailLoadErrorText: string;
  detailNotUpdated: string;
  detailNotFoundTitle: string;
  detailNotFoundText: string;
  detailSectionEmpty: string;
  /* Table et List */
  selectAll: string;
  columnWidth: (label: string) => string;
  rowActions: string;
  /** Nom d'une action de ligne : « Archiver Rapport trimestriel » (Table.spec.md). */
  rowAction: (action: string, row: string) => string;
  /** Nom du bouton « … » d'une ligne. */
  moreActionsFor: (row: string) => string;
  groupCount: (n: number) => string;
  /* DataGrid (D-502 à D-508) */
  gridCopy: string;
  gridCut: string;
  gridPaste: string;
  gridClear: string;
  gridSkipped: (n: number) => string;
  gridNotSaved: string;
  gridNumberExpected: string;
  gridPasteKeyboard: string;
  gridLoadingChildren: string;
  gridTrue: string;
  gridFalse: string;
  diagramLabel: string;
  copySource: string;
  sourceCopied: string;
  enlargeDiagram: string;
  diagramError: string;
  diagramLoading: string;
  commandPalette: string;
  commandPlaceholder: string;
  recentCommands: string;
  searchFailed: string;
  autosaveInvalid: string;
  autosaveFailed: string;
  draftFound: string;
  draftRestore: string;
  draftDelete: string;
  collapseAll: string;
  expandAll: string;
  filterMenu: string;
  filterPlaceholder: string;
  showValue: string;
  hideValue: string;
  showMore: string;
  countOf: (n: number, total: number) => string;
  loadingResults: string;
  retry: string;
  /** ErrorBoundary (D-501). */
  viewUnavailable: string;
  viewUnavailableHint: string;
  technicalDetails: string;
  notUpdated: string;
  /** Âge des résultats gardés après un échec : « Dernière mise à jour il y a 12 minutes. » (D-434). */
  lastUpdated: (when: string) => string;
  loadErrorTitle: string;
  loadErrorText: string;
  noResultsFor: string;
  noResultsHint: string;
  clearSearch: string;
  /* SearchInput */
  searchIn: (label: string) => string;
  searchCriteria: string;
  removeCriterion: (label: string) => string;
  moreCriteria: (n: number) => string;
  searching: string;
  searchingRow: string;
  suggestions: string;
  searchFor: (text: string) => string;
  elements: string;
  suggestionsUnavailable: string;
  noElements: string;
  clearAll: string;
  /* Button, IconButton et squelettes : un seul libellé d'attente */
  loading: string;
  /* Petits éléments d'affichage (D-160 à D-169) */
  codeSample: string;
  progressOf: (value: string, max: string) => string;
  /* Gabarits DetailPage et Page */
  backTo: (label: string) => string;
  /** Barre de relecture d'une page, d'un bloc, d'une carte (D-426). */
  refreshing: string;
  /** NodeDiagram (D-562). */
  diagramEmpty: string;
  diagramActions: string;
  diagramFit: string;
  diagramEditNode: string;
  diagramEditEdge: string;
  diagramConnectHint: string;
  /** Graphique (D-428) : nom du tableau de données lu par les lecteurs d'écran. */
  chartDataTable: (label: string) => string;
  /** Graphique (D-428) : aucune donnée. */
  chartNoData: string;
  pageLoadErrorTitle: string;
  pageLoadErrorText: string;
  sectionLoadError: string;
  notFoundTitle: string;
  /* ActionBar */
  moreActions: string;
  confirmQuestion: (label: string) => string;
  /* Notifications (Toast, NotificationCenter) */
  notifications: string;
  notificationsUnread: (n: number) => string;
  /** Une alerte ou une erreur répétée, après son titre (D-821). */
  notificationTimes: (n: number) => string;
  closeNotification: string;
  removeNotification: string;
  noNotifications: string;
  unreadNotification: string;
  noNotificationsHint: string;
  today: string;
  yesterday: string;
  toneSuccess: string;
  toneInfo: string;
  toneWarning: string;
  toneDanger: string;
  closeNotificationCenter: string;
  /* Modal et confirmation */
  close: string;
  cancel: string;
  actionFailed: string;
  /* Champs de formulaire (D-022, D-132) */
  optional: string;
  requiredField: string;
  requiredChoice: string;
  requiredCheckbox: string;
  requiredGroup: string;
  invalidEmail: string;
  invalidUrl: string;
  invalidValue: string;
  choose: string;
  charCount: (n: number, max: number) => string;
  /* Message d'un champ obligatoire vide, construit à partir du libellé (D-344) */
  requiredText: (label: string) => string;
  requiredPick: (label: string) => string;
  requiredTick: (label: string) => string;
  /* Limite de caractères dépassable (D-343) */
  charsOver: (n: number) => string;
  charsLeft: (n: number) => string;
  tooLong: (max: number) => string;
  /* Récapitulatif des erreurs de FormPage (D-341) */
  errorSummary: (n: number) => string;
  /* ComboBox */
  showChoices: string;
  chosenItems: (label: string) => string;
  removeItem: (label: string) => string;
  addValue: (text: string) => string;
  typeMoreChars: (n: number) => string;
  resultsUnavailable: string;
  noResults: string;
  /** Liste limitée (ComboBox `maxVisibleItems`, D-487). */
  moreResults: (count: number) => string;
  /* Valeurs typées (D-170, D-171) */
  locale: string;
  yes: string;
  no: string;
  justNow: string;
  emptyValue: string;
  /* ListPage (D-173 à D-178) */
  itemCount: (n: string) => string;
  rangeOf: (first: string, last: string, total: string) => string;
  shownOf: (n: string, total: string) => string;
  pagination: string;
  previousPage: string;
  nextPage: string;
  selectedCount: (n: string) => string;
  clearSelection: string;
  /* Formulaires déclaratifs : FormPage, useOpenForm (D-190 à D-198) */
  unsavedChanges: string;
  saving: string;
  saved: string;
  saveFailed: string;
  fixErrors: string;
  discardTitle: string;
  discardMessage: string;
  discard: string;
  invalidNumber: string;
  numberTooSmall: (min: number) => string;
  numberTooLarge: (max: number) => string;
  /* SettingsPage */
  settingsSections: string;
  /** Ce que cherche la recherche des réglages : « Rechercher dans {…} ». */
  /** Nom du champ de recherche des Réglages (D-826). */
  settingsSearch: string;
  /** Flèche qui quitte les Réglages. */
  settingsBack: string;
  /** Nombre d’une entrée du menu : ce qui attend l’utilisateur. */
  settingsToSee: (n: number) => string;
  settingOn: string;
  settingOff: string;
  noSettingsFound: string;
  backToSections: string;
  /** Titre du repli des sections avancées d'une rubrique (D-642). */
  settingsAdvanced: string;
  settingNotSaved: string;
  /** Progression d'un parcours d'étapes, sous l'en-tête d'une rubrique (D-677) : « 3 étapes sur 6 faites ». */
  settingsProgress: (done: number, total: number) => string;
  /** État d'une ligne `step`, lu avant son libellé par les lecteurs d'écran (D-677). */
  settingsStepDone: string;
  settingsStepCurrent: string;
  settingsStepTodo: string;
  settingsStepOptional: string;
  /* Ligne `shortcut` (D-463) */
  shortcutNone: string;
  shortcutRecording: string;
  shortcutHint: string;
  shortcutNeedsModifier: (key: string) => string;
  shortcutNeedsGlobalModifier: (key: string, alt: string) => string;
  shortcutUsedBy: (name: string) => string;
  shortcutReset: (label: string) => string;
  shortcutChange: (label: string) => string;
  settingsLoadError: string;
  settingsLoadErrorText: string;
  loadingSettings: string;
  /* TreeView (D-266 à D-268) */
  childrenLoadFailed: string;
  noItems: string;
  /** Bouton chevron d'un nœud ; React Aria y ajoute le libellé du nœud. */
  expand: string;
  collapse: string;
  moveItem: (label: string) => string;
  /** Bouton « ? » d'un élément de List : nom accessible (D-664). */
  aboutItem: (label: string) => string;
  /* Terminal (D-282 à D-284) */
  /* EventTimeline (D-566) */
  eventTimelineLoading: (lane: string) => string;
  eventTimelineError: (lane: string) => string;
  /** Nom d'une teinte d'identité (HuePicker, D-567). */
  hueName: (hue: "steel" | "blue" | "violet" | "pink" | "red" | "orange" | "green" | "teal") => string;
  terminalDescription: string;
  terminalReadOnlyDescription: string;
  terminalOpening: string;
  terminalConnecting: string;
  terminalOpen: string;
  terminalClosed: (reason?: string) => string;
  terminalError: (reason?: string) => string;
  terminalUnavailable: (reason: string) => string;
  terminalLeave: string;
  terminalSize: string;
  terminalReadOnly: string;
  selectionCopied: string;
  copyFailed: string;
  /* LogViewer (D-285 à D-289) */
  logTools: string;
  logLevel: (level: string) => string;
  levelAll: string;
  levelWarning: string;
  levelError: string;
  levelAllLines: string;
  levelWarnings: string;
  levelErrors: string;
  logSearch: string;
  matchOf: (index: number, total: number) => string;
  noMatchingLine: string;
  previousMatch: string;
  nextMatch: string;
  followEnd: string;
  wrapLines: string;
  showTimestamps: string;
  errorList: string;
  sidePanel: string;
  copyLog: string;
  copySelection: string;
  copied: string;
  lineCount: (n: number) => string;
  droppedLines: (n: number) => string;
  errorCount: (n: number) => string;
  warningCount: (n: number) => string;
  logLive: string;
  logEnded: string;
  followPaused: (newLines: number) => string;
  backToEnd: string;
  loadingLog: string;
  waitingLines: string;
  emptyLog: string;
  noLineAtLevel: string;
  logErrors: string;
  errorsTitle: (n: number) => string;
  lineNumber: (n: number) => string;
  noErrors: string;
  errorListLimit: (n: number) => string;
  lineCut: string;
  /* DiffView (D-290 à D-299) */
  diffToolbar: string;
  diffSideBySide: string;
  diffShowUnchanged: string;
  diffPrevious: string;
  diffNext: string;
  diffKeysHint: string;
  diffAddedLine: string;
  diffRemovedLine: string;
  diffStat: (added: number, removed: number) => string;
  diffChanges: (n: number) => string;
  diffNone: string;
  diffNoneText: string;
  diffBinary: string;
  diffBinaryNotice: string;
  diffEolNotice: (from: string, to: string) => string;
  diffNoEol: string;
  diffTruncated: string;
  diffUnchanged: (n: number) => string;
  diffShowLines: (n: number) => string;
  diffUnchangedFrom: (n: number, line: number) => string;
  diffChangeAt: (index: number, total: number, before?: string, after?: string) => string;
  diffLines: (from: number, to: number) => string;
  diffFile: string;
  diffFileAdded: string;
  diffFileDeleted: string;
  diffFileRenamed: string;
  /* DocumentViewer et HtmlContent (D-310 à D-319) */
  documentToolbar: string;
  pageOf: (n: number, total: number) => string;
  pageNumber: (n: number) => string;
  documentPages: (label: string, n: number) => string;
  zoomIn: string;
  zoomOut: string;
  fitWidth: string;
  fitPage: string;
  pageTools: string;
  zoomPercent: (n: number) => string;
  download: string;
  readingDocument: string;
  documentUnreadable: string;
  documentReadFailed: string;
  pdfPassword: string;
  pdfInvalid: string;
  pdfUnavailable: string;
  /* Aperçus Office de DocumentViewer (D-645) */
  officeUnavailable: string;
  officeInvalid: string;
  officePassword: string;
  /** La taille d'un document, à côté de son nom (D-876). */
  pageTotal: (n: number) => string;
  slideTotal: (n: number) => string;
  sheetTotal: (n: number) => string;
  mediaPause: string;
  mediaUnreadable: string;
  narrationMuted: string;
  narrationPaused: string;
  slideOf: (n: number, total: number) => string;
  documentSlides: (label: string, n: number) => string;
  sheetList: string;
  sheetTruncated: (rows: number, columns: number) => string;
  unsupportedFormat: string;
  unsupportedFormatText: (kind: string) => string;
  unknownFormat: string;
  imagesHidden: (n: number) => string;
  showImages: string;
  /* InlineEdit, ProgressIndicator (D-323, D-325) */
  editValue: (label: string) => string;
  stepDone: string;
  stepError: string;
  /* FormPage en étapes (D-364) */
  formSteps: string;
  recapStep: string;
  edit: string;
  /* Markdown et MarkdownEditor (D-303 à D-309) */
  copyBlock: string;
  blockCopied: string;
  table: string;
  taskDone: string;
  taskTodo: string;
  image: string;
  formatting: string;
  heading: (level: number) => string;
  bold: string;
  italic: string;
  inlineCode: string;
  link: string;
  bulletList: string;
  orderedList: string;
  quote: string;
  preview: string;
  nothingToPreview: string;
  imageUploading: (name: string) => string;
  imageNotAdded: (name: string) => string;
  linkTextPlaceholder: string;
  linkUrlPlaceholder: string;
  /* LoginPage (D-339) */
  loginTitle: string;
  loginIdentifier: string;
  loginPassword: string;
  loginShowPassword: string;
  loginRemember: string;
  loginForgot: string;
  loginSubmit: string;
  loginOr: string;
  loginFailed: string;
  loginIdentifierMissing: string;
  loginPasswordMissing: string;
  loginProviders: string;
  /* Tableau, onglets, zones, accès refusé (D-345 à D-351) */
  selectAllMatching: (n: string) => string;
  allSelectedCount: (n: string) => string;
  clearAllSelection: string;
  columns: string;
  /** Bouton de tri d'une liste sans en-têtes (D-806). */
  sort: string;
  sortAscending: string;
  sortDescending: string;
  rowsPerPage: string;
  pageOfPages: (page: string, pages: string) => string;
  modified: string;
  skipToContent: string;
  forbiddenList: string;
  forbiddenItem: string;
  forbiddenText: string;
  requestAccess: string;
  /* DatePicker, DateRangePicker (Nouveaux P1, D1 à D4) */
  openCalendar: string;
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  /** Titre du calendrier, bouton qui ouvre le choix du mois : « novembre 2026, choisir le mois et l'année ». */
  pickMonthYear: (current: string) => string;
  /** Titre de la vue des mois, bouton qui revient aux jours : « 2026, revenir aux jours ». */
  backToDays: (year: string) => string;
  datePresets: string;
  dateTooEarly: (min: string) => string;
  dateTooLate: (max: string) => string;
  dateUnavailable: string;
  dateRangeReversed: string;
  /* NumberField (Nouveaux P1, N1 à N3) */
  increase: string;
  decrease: string;
  numberRange: (min: string, max: string) => string;
  numberMin: (min: string) => string;
  numberMax: (max: string) => string;
  numberStep: (step: string) => string;
  /* Alert (Nouveaux P1, A1 à A3) */
  closeAlert: string;
  /* FileUpload, FileList (Nouveaux P2-P3, F1 à F3) */
  /** Début de la phrase de la zone, avant le bouton : « Déposez des fichiers ici ou ». */
  fileDropHere: (multiple: boolean) => string;
  /** Bouton de la zone : « choisir des fichiers ». */
  fileChoose: (multiple: boolean) => string;
  /** Aide de la zone : « PDF ou image, 10 Mo au plus ». */
  fileHint: (types: string | undefined, maxSize: string | undefined) => string;
  /** Famille de types dans l'aide : `image/*` → « image ». */
  fileKind: (kind: "image" | "video" | "audio" | "text") => string;
  fileTypeRejected: (type: string) => string;
  fileTooLarge: (size: string, maxSize: string) => string;
  fileOnlyOne: string;
  fileList: string;
  filesRejected: string;
  fileStatusPending: string;
  fileStatusUploading: (percent: string | undefined) => string;
  fileStatusDone: string;
  fileStatusError: string;
  fileUploadingName: (name: string) => string;
  fileAnnounce: (name: string, status: string) => string;
  retryFile: (name: string) => string;
  /* Card (Nouveaux P2-P3, C1) : ton d'une évolution, lu après le texte. */
  cardDeltaTone: (tone: "positive" | "negative") => string;
  /* SplitButton, Slider, ColorPicker (Nouveaux P4 ; D-365 à D-367). */
  splitMoreOptions: (label: string) => string;
  sliderMinimum: string;
  sliderMaximum: string;
  colorHex: string;
  colorOther: string;
  colorName: (key: "blue" | "orange" | "green" | "yellow" | "pink" | "darkGreen" | "violet" | "red") => string;
  colorLowContrast: (ratio: string) => string;
  /* CodeField (Nouveaux P4, K1) : avancement lu poliment, code incomplet. */
  codeProgress: (filled: number, total: number) => string;
  codeIncomplete: (length: number, numeric: boolean) => string;
  /* UsageRing et UsageMeter (D-378) */
  usageContext: string;
  usagePanel: string;
  usageSeeAll: string;
  usageResetsAt: (date: string) => string;
  usageLevel: (tone: "warning" | "danger") => string;
  usageValueText: (percent: string, level: string | null) => string;
  usageRingName: (label: string, valueText: string) => string;
  /* ChatComposer et ChatOptions (D-371) */
  keyEscape: string;
  keySpace: string;
  /** Verrouillage des majuscules, sur une touche : 4 lettres. */
  keyCaps: string;
  /* JobList (D-842) */
  jobRun: (title: string) => string;
  jobAgain: (title: string) => string;
  jobPause: (title: string) => string;
  jobResume: (title: string) => string;
  jobRemove: (title: string) => string;
  jobStopping: string;
  jobPaused: string;
  usedBy: (names: string) => string;
  copyCommand: (command: string) => string;
  programChecking: string;
  programMissing: string;
  programOutdated: (version: string, needed: string) => string;
  programDone: string;
  programChoose: string;
  programChosen: string;
  programReset: string;
  programAbsent: string;
  programSetup: string;
  programUnreachable: string;
  programSite: string;
  folderOpen: (title: string) => string;
  folderCurrent: string;
  folderName: string;
  folderContents: (names: string) => string;
  accessRemove: (access: string, owner: string) => string;
  voicePlay: string;
  voiceStop: string;
  meetingLive: string;
  meetingOpening: string;
  meetingListening: string;
  meetingSeparating: string;
  meetingStop: string;
  meetingExpand: string;
  meetingView: string;
  meetingSummary: string;
  meetingTranscript: string;
  meetingPhrases: string;
  meetingMissing: string;
  meetingUnknownVoice: string;
  meetingFresh: (n: number) => string;
  meetingBackToLive: string;
  meetingWho: (name: string) => string;
  meetingNameVoice: (name: string) => string;
  meetingName: string;
  meetingNewName: string;
  meetingKeepVoice: string;
  meetingDecisions: string;
  meetingActions: string;
  meetingWriting: string;
  meetingMuted: string;
  composerMessage: string;
  composerAdd: string;
  composerAttachFiles: string;
  composerSend: string;
  composerSendNow: string;
  composerResume: string;
  composerStop: string;
  composerQueueHint: (keys: string) => string;
  composerDropHere: string;
  composerListening: string;
  /* MentionInput (D-372) */
  mentionSearching: string;
  mentionEmpty: string;
  mentionError: string;
  mentionSuggestions: (label: string) => string;
  /* MessageQueue (D-373) */
  queueLabel: (n: number) => string;
  queueMoved: (position: number, total: number) => string;
  sectionMove: (title: string, position: number, total: number) => string;
  sectionMoved: (title: string, position: number, total: number) => string;
  /* DragHandle (D-492) */
  /** Consigne lue avec la poignée. */
  dragHandleHint: string;
  dragLifted: string;
  dragDropped: string;
  dragCancelled: string;
  /* Sidebar.TreeItem, renommage sur place (D-489) */
  renameItem: (title: string) => string;
  renameField: (title: string) => string;
  queueWaiting: string;
  queueEdit: (n: number) => string;
  queueRemove: (n: number) => string;
  queueSendNow: (n: number) => string;
  /** Ligne de la file : comment la déplacer et la modifier. */
  queueCardHint: string;
  queueCardEditHint: string;
  /* AttachmentChip (D-374) */
  attachmentList: string;
  attachmentPastedText: (n: number) => string;
  attachmentTextSummary: (label: string, characters: string) => string;
  attachmentView: (label: string) => string;
  attachmentContent: (label: string) => string;
  attachmentPending: (name: string) => string;
  attachmentError: (name: string) => string;
  /* ImageThumbnail, ImageGallery (D-383) */
  imageEnlarge: (alt: string) => string;
  imageLoading: (alt: string) => string;
  imageUnavailable: string;
  imageRetry: (alt: string) => string;
  imagePrevious: string;
  /* ArtifactPreview (D-596) */
  artifactPrevious: string;
  artifactNext: string;
  artifactPosition: (n: number, total: number) => string;
  artifactFirst: string;
  artifactLast: string;
  artifactFullscreen: string;
  artifactExitFullscreen: string;
  artifactUpdating: string;
  imageNext: string;
  imagePosition: (n: number, total: number) => string;
  imageMore: (n: number) => string;
  imageMoreLabel: (n: number, group: string) => string;
  /* ChatTranscript, ChatMessage, MessageActions (D-375) */
  transcriptLabel: string;
  transcriptNewMessages: string;
  /** Repères des messages de l'utilisateur, à gauche (D-747). */
  transcriptMarks: string;
  transcriptToBottom: string;
  /* ChatPage (D-382) */
  chatPageDropHere: string;
  /* SourceList (D-411) */
  sourcesLabel: string;
  sourceName: (n: number, title: string, detail?: string) => string;
  /* EmptyState, suggestions (D-413) */
  suggestionsLabel: string;
  /* ListPage, dépôt de fichiers (D-416) */
  listPageDropHere: string;
  /* Page, dépôt de fichiers (D-418) */
  pageDropHere: string;
  messageYou: string;
  messageContext: string;
  messageAssistant: string;
  messageActions: string;
  messageCopy: string;
  messageCopied: string;
  messageQuote: string;
  messageRetry: string;
  messageFork: string;
  messageEdit: string;
  messageEditCancel: string;
  messageEditSend: string;
  /** « Envoyer maintenant » d'un message en file (D-442). */
  messageSendNow: string;
  /** « Retirer le message » d'un message en file (D-442). */
  messageRemove: string;
  /* AgentActivity, WorkStatus, WorkSummary (D-376) */
  activityRunning: string;
  activityDone: string;
  activityFailed: string;
  /** Outil interrompu (D-384). */
  activityStopped: string;
  /** Échecs comptés sur la ligne de travail : « 2 échecs » (D-741). */
  activityFailures: (n: number) => string;
  /* ActivityVisual (D-743) */
  activityOutput: string;
  activityWritten: string;
  activityChecks: (passed: number, failed: number) => string;
  activityDetail: (title: string) => string;
  /** Nom du chevron quand l'objet est un lien (D-384). */
  activityToggle: (title: string) => string;
  /** Nom du groupe de pièces sous la sortie (D-384). */
  activityAttachments: (title: string) => string;
  /** Résumé du groupe ; `stopped` : outils arrêtés (D-384). */
  activityGroup: (total: number, running: number, failed: number, stopped: number) => string;
  workDuration: (seconds: number) => string;
  workThinking: string;
  workTool: (name: string) => string;
  workWriting: string;
  workApproval: string;
  workWorking: string;
  workSince: (duration: string) => string;
  workSummary: (duration: string, tools: number) => string;
  /* Orchestration d'agents : délégation, messages, échange, compte rendu (D-444 à D-447) */
  /** « Ouvrir l'agent » d'une délégation ou d'un compte rendu. */
  agentOpen: string;
  /** Nature d'un message entre agents. */
  agentNatureInfo: string;
  agentNatureTask: string;
  agentOpenNamed: (name: string) => string;
  agentNatureQuestion: string;
  agentNatureAnswer: string;
  agentNatureDecision: string;
  /** Lu à la place de la flèche « → » entre émetteur et destinataire. */
  agentMessageTo: string;
  /** Champ de réponse à un message : nom et texte d'attente. */
  agentReplyLabel: (from: string) => string;
  agentReplyPlaceholder: string;
  agentReply: string;
  /** En-tête d'un échange entre deux agents. */
  agentExchange: string;
  /** Lu à la place de « ⇄ » entre les deux agents d'un échange. */
  agentExchangeAnd: string;
  agentExchangeCount: (count: number) => string;
  agentExchangeStop: (a: string, b: string) => string;
  /** Compte rendu : « Retour de », statuts, outils, sections, actions. */
  agentReportFrom: string;
  agentReportSuccess: string;
  agentReportPartial: string;
  agentReportFailed: string;
  agentReportStopped: string;
  agentReportTools: (count: number) => string;
  agentReportQuestions: string;
  agentReportDeliveries: string;
  agentReportCommit: string;
  agentReportPullRequest: string;
  agentReportArtifacts: string;
  agentReportResume: string;
  agentReportBatch: (count: number) => string;
  /* BackgroundTasks (D-401) */
  /** Nom de la liste des tâches. */
  tasksLabel: string;
  /** Aucune tâche en cours ni finie. */
  tasksEmpty: string;
  /** Bouton d'arrêt d'une tâche. */
  taskStop: (title: string) => string;
  /** Résumé : tâches finies (réussies ou non). */
  /** Issue d'une tâche de fond finie (D-472). */
  taskFailed: string;
  taskStopped: string;
  tasksFinished: (count: number) => string;
  /** Résumé : tâches en échec, en `--danger`. */
  tasksFailed: (count: number) => string;
  /* ActivityPanel (D-783) */
  /** Bouton qui lance une automatisation sans attendre son heure. */
  activityRun: (title: string) => string;
  /** Rien en cours, rien à venir, aucun fichier. */
  activityEmpty: string;
  /** Nom de la liste : tâches en cours, puis automatisations. */
  activityList: string;
  activityFiles: string;
  /** Mène aux automatisations que le suivi ne montre pas. */
  activitySeeAll: string;
  /* ProfilePanel (D-785) */
  profileMission: string;
  profileColor: string;
  /** Nom d'un repère sur l'échelle des heures. */
  profileHour: (title: string) => string;
  profileAdd: string;
  profileAddRule: string;
  /** Nom d'une règle, d'après son rang. */
  profileRule: (rank: number) => string;
  /* ChoicePrompt (D-377) */
  choiceQuestion: string;
  choicePermission: string;
  choiceOptions: string;
  choiceOther: string;
  choiceReply: string;
  choiceAnswer: string;
  choiceSend: string;
  choiceCancel: string;
  /* FloatingPill, FloatingCard (D-684, D-685) */
  floatingListening: string;
  /** Nom du texte préparé d'une carte flottante sans étiquette (D-695). */
  floatingBody: string;
  /** Flux de la voix de l'assistant qui parle (D-694). */
  floatingSpeaking: string;
  floatingThinking: string;
  floatingMessage: string;
  floatingUndo: string;
  /** Bouton d'annulation avec son compte à rebours : « Annuler · 5 s ». */
  floatingUndoCountdown: (label: string, seconds: number) => string;
  /** Compteur « +2 », pour les lecteurs d'écran. */
  floatingPending: (n: number) => string;
  floatingItems: string;
  floatingChoices: string;
  floatingClose: string;
  /* Activités en arrière-plan (D-690, D-691) */
  /** Nom de la pastille du haut (D-707). */
  floatingAgents: string;
  /** Avatar d'un agent qui travaille : « Mails, au travail » (D-709). */
  floatingAnswerTarget: (name: string) => string;
  floatingAgentWorks: (name: string) => string;
  floatingAgentFailed: (name: string) => string;
  /** Nom de la carte des tâches : « Tâches de Mails » (D-709). */
  floatingTasksOf: (name: string) => string;
  floatingTaskRunning: string;
  floatingTaskWaiting: string;
  floatingNoTask: string;
  floatingOpenAgent: (name: string) => string;
  /** Durée d'une activité : « Depuis 12 min ». */
  floatingActivityElapsed: (minutes: number) => string;
  /** Clic sur l'objet d'une demande : le voir en grand (Companion, D-730). */
  companionOpen: string;
  /* La pile de Companion (D-878) */
  companionStack: string;
  companionToSee: (n: number) => string;
  companionRank: (at: number, n: number) => string;
  companionList: string;
  companionBack: string;
  companionPrevious: string;
  companionNext: string;
  companionCloseAll: string;
  companionReplyHint: string;
  companionMore: (n: number) => string;
  /** Nom accessible d'un bouton à lettre : « Option A : … ». */
  companionOption: (letter: string, text: string) => string;
  companionExcerpt: (time: string) => string;
  markdownReplay: string;
  /* Mark (D-686) */
  markSource: (source: string) => string;
  /* PreviewOverlay (D-687) */
  overlayCloseAsk: string;
  overlaySources: string;
  /** Pied de la feuille : « Sources : a · b ». */
  overlaySourcesLine: (label: string, items: string) => string;
  /* PreviewOverlay, en-tête d'un message (D-867) */
  sheetFrom: string;
  sheetTo: string;
  sheetCc: string;
  sheetBcc: string;
  /** Bouton qui montre les adresses des destinataires. */
  sheetAddresses: string;
  /** Petite ligne d'un message reçu : « à Paul Morel, Inès Caron ». */
  sheetRecipients: (names: string) => string;
  /** « + 2 en copie ». */
  sheetCopies: (count: number) => string;
  sheetEarlier: string;
  sheetItems: string;
  /* PlanTracker (D-610) */
  /** Ligne repliée, pour les lecteurs d'écran : « Étape 2 sur 5 : Clarifier la demande ». */
  planStep: (rank: number, total: number, label: string) => string;
  planSteps: string;
  planPending: string;
  planRunning: string;
  planDone: string;
  planPaused: string;
  planResume: string;
  /* Thèmes, langue, taille du texte (D-632 à D-636) */
  languageLabel: string;
  textScaleLabel: string;
  themeLabel: string;
  themeEditor: string;
  themeStartFrom: string;
  themeName: string;
  themePreviewMode: string;
  themeLight: string;
  themeDark: string;
  themeColors: string;
  themeAccent: string;
  themeSurface: string;
  themeSurfaceSide: string;
  themeSideBg: string;
  themeSideFg: string;
  themeShape: string;
  themeFont: string;
  themeFontSystem: string;
  themeFontMono: string;
  themeHeadingWeight: string;
  themeWeightMedium: string;
  themeWeightSemibold: string;
  themeWeightBold: string;
  themeSignature: string;
  themeTabs: string;
  themeTabsPill: string;
  themeTabsUnderline: string;
  themeNavIndicator: string;
  themeNavFill: string;
  themeNavBar: string;
  themeTableHeader: string;
  themeTablePlain: string;
  themeTableTinted: string;
  themeButtonSecondary: string;
  themeButtonFill: string;
  themeButtonOutline: string;
  themeFocusRing: string;
  themeFocusThin: string;
  themeFocusThick: string;
  themePreview: string;
  themeSampleTitle: string;
  themeSampleText: string;
  themeSampleNav: (index: number) => string;
  themeSampleTabs: (index: number) => string;
  themeSampleColumns: (index: number) => string;
  themeSampleRows: (index: number) => string;
  themeSampleStatus: string;
  themeSamplePrimary: string;
  themeSampleSecondary: string;
  themeSampleLink: string;
  themeSavable: string;
  themeNotSavable: (n: number) => string;
  themeAccentInvalid: string;
  themeAccentWhiteText: (ratio: string) => string;
  themeAccentDarkText: (ratio: string) => string;
  themeAccentDarkFg: (ratio: string) => string;
  themeParseNotObject: string;
  themeParseNoName: string;
  themeParseUnknown: (key: string) => string;
  themeParseRejected: (key: string) => string;
  /** Noms affichés des thèmes prêts, par `name` (D-640). Le `name` reste l'identifiant ; un thème de l'utilisateur garde son `label`. */
  themePresetNames: SocleThemePresetNames;
  /* StatusTiles : verdict lu par la lecture d'écran (D-640) */
  statusTileSuccess: string;
  statusTileWarning: string;
  statusTileDanger: string;
  statusTileNeutral: string;
  /** Nom accessible d'une pastille ou d'un segment : « CI : conforme ». */
  statusTileState: (label: string, state: string) => string;
  statusTileNoEnvironment: string;
}

/** Noms des thèmes prêts (`SOCLE_THEMES`), par `name`. Un thème prêt ajouté reçoit sa clé ici, dans chaque langue. */
export interface SocleThemePresetNames {
  neutre: string;
  "contraste-eleve": string;
  ardoise: string;
  sable: string;
  foret: string;
}

const s = (n: number) => (n > 1 ? "s" : "");
const num = (n: number) => n.toLocaleString("fr-FR");
/** Libellé dans une phrase : initiale en minuscule, sauf sigle (« URL du site » reste tel quel). */
export const frenchMessages: SocleMessages = {
  keyShift: "Maj",
  keyBackspace: "Retour arrière",
  keyDelete: "Suppr",
  keyEnter: "Entrée",
  expandSidebar: "Déplier la sidebar",
  collapseSidebar: "Replier la sidebar",
  back: "Précédent",
  forward: "Suivant",
  detailPanel: "Panneau de détail",
  detail: "Détail",
  closeDetail: "Fermer le détail",
  detailWidth: "Largeur du panneau de détail",
  sidebarWidth: "Largeur du menu",
  pageSettings: (name) => `Réglages : ${name}`,
  expandDetail: "Agrandir le panneau de détail",
  more: "Plus",
  showZone: (label) => `Afficher ${label}`,
  resizeZone: (label) => `Redimensionner ${label}`,
  newTab: "Nouvel onglet",
  closeZone: (label) => `Fermer ${label}`,
  minimizeWindow: "Réduire",
  maximizeWindow: "Agrandir",
  restoreWindow: "Restaurer",
  closeWindow: "Fermer",
  search: "Rechercher",
  mainNavigation: "Navigation principale",
  expandItem: (l) => `Déplier ${l}`,
  collapseItem: (l) => `Replier ${l}`,
  childCount: (n) => `${n} élément${s(n)}`,
  unreadCount: (n) => `${n} non lu${s(n)}`,
  unread: "Non lu",
  toDo: "À traiter",
  succeeded: "Terminé avec succès",
  conversation: "Conversation",
  showMoreCount: (n) => `Afficher plus (${n})`,
  showLess: "Afficher moins",
  actionsOn: (t) => `Actions sur ${t}`,
  account: "Compte",
  footerNavigation: "Navigation du bas",
  workspaces: "Espaces de travail",
  workspaceLabel: "Espace de travail :",
  workspaceSwitch: (name) => `Espace de travail : ${name}. Changer d'espace`,
  settings: "Réglages",
  opensInBrowser: "S'ouvre dans le navigateur",
  readOnly: "Lecture seule",
  activity: "Activité en cours",
  viewsOf: (p) => `Vues de la page ${p}`,
  closeView: (l) => `Fermer la vue ${l}`,
  allViews: "Toutes les vues",
  currentView: (l) => `Vue : ${l}`,
  detailEmpty: "Sélectionnez un élément pour voir son détail.",
  detailLoadErrorTitle: "Impossible de charger le détail",
  detailLoadErrorText: "Le service ne répond pas.",
  detailNotUpdated: "Le détail n'a pas pu être mis à jour.",
  detailNotFoundTitle: "Élément introuvable",
  detailNotFoundText: "Il a peut-être été supprimé.",
  detailSectionEmpty: "Aucune information",
  selectAll: "Tout sélectionner",
  columnWidth: (l) => `Largeur de la colonne ${l}`,
  rowActions: "Actions",
  rowAction: (a, r) => `${a} ${r}`,
  moreActionsFor: (r) => `Plus d'actions pour ${r}`,
  groupCount: (n) => `${n} ligne${n > 1 ? "s" : ""}`,
  gridCopy: "Copier",
  gridCut: "Couper",
  gridPaste: "Coller",
  gridClear: "Effacer",
  gridSkipped: (n) => `${n} case${n > 1 ? "s" : ""} ignorée${n > 1 ? "s" : ""} : lecture seule, valeur refusée ou hors du tableau.`,
  gridNotSaved: "La modification n'a pas été enregistrée.",
  gridNumberExpected: "Saisissez un nombre.",
  gridPasteKeyboard: "Pour coller ici, utilisez Ctrl+V.",
  gridLoadingChildren: "Chargement des lignes enfants…",
  gridTrue: "VRAI",
  gridFalse: "FAUX",
  diagramLabel: "Schéma",
  copySource: "Copier le source",
  sourceCopied: "Source copié",
  enlargeDiagram: "Agrandir",
  diagramError: "Schéma illisible",
  diagramLoading: "Chargement du schéma…",
  commandPalette: "Palette de commandes",
  commandPlaceholder: "Rechercher une commande ou un objet…",
  recentCommands: "Récents",
  searchFailed: "Recherche impossible",
  autosaveInvalid: "À corriger",
  autosaveFailed: "Échec de l'enregistrement",
  draftFound: "Un brouillon non enregistré a été retrouvé.",
  draftRestore: "Restaurer",
  draftDelete: "Supprimer le brouillon",
  collapseAll: "Tout replier",
  expandAll: "Tout déplier",
  filterMenu: "Filtrer le menu",
  filterPlaceholder: "Filtrer…",
  showValue: "Afficher la valeur",
  hideValue: "Masquer la valeur",
  showMore: "Afficher plus",
  countOf: (n, t) => `${n} sur ${t}`,
  loadingResults: "Chargement des résultats",
  retry: "Réessayer",
  viewUnavailable: "Cette vue ne peut pas être affichée.",
  viewUnavailableHint: "Réessayez pour afficher de nouveau son contenu.",
  technicalDetails: "Détails techniques",
  notUpdated: "Résultats non mis à jour : le service ne répond pas.",
  lastUpdated: (when) => `Dernière mise à jour ${when}.`,
  loadErrorTitle: "Impossible de charger les résultats",
  loadErrorText: "Le service ne répond pas. Vos critères sont gardés.",
  noResultsFor: "Aucun résultat pour",
  noResultsHint: "Vérifiez l'orthographe ou retirez un critère.",
  clearSearch: "Effacer la recherche",
  searchIn: (l) => `Rechercher dans ${l}`,
  searchCriteria: "Critères de recherche",
  removeCriterion: (l) => `Retirer ${l}`,
  moreCriteria: (n) => `Afficher les ${n} autres critères`,
  searching: "Recherche en cours",
  searchingRow: "Recherche…",
  suggestions: "Suggestions",
  searchFor: (t) => `Rechercher « ${t} »`,
  elements: "Éléments",
  suggestionsUnavailable: "Suggestions indisponibles",
  noElements: "Aucun élément trouvé",
  clearAll: "Tout effacer",
  loading: "Chargement…",
  codeSample: "Extrait de code",
  progressOf: (v, max) => `${v} sur ${max}`,
  backTo: (l) => `Retour à ${l}`,
  refreshing: "Mise à jour…",
  diagramEmpty: "Schéma vide",
  diagramActions: "Actions du schéma",
  diagramFit: "Ajuster",
  diagramEditNode: "Modifier",
  diagramEditEdge: "Modifier l’interaction",
  diagramConnectHint: "Faites glisser vers un autre bloc pour les relier",
  chartDataTable: (l) => `Données du graphique : ${l}`,
  chartNoData: "Aucune donnée",
  pageLoadErrorTitle: "Impossible de charger la page",
  pageLoadErrorText: "Le service ne répond pas. Réessayez dans un instant.",
  sectionLoadError: "Impossible de charger cette partie",
  notFoundTitle: "Élément introuvable",
  moreActions: "Plus d'actions",
  confirmQuestion: (l) => `${l} ?`,
  notifications: "Notifications",
  notificationsUnread: (n) => `Notifications, ${n} non lue${s(n)}`,
  notificationTimes: (n) => `${n} fois`,
  closeNotification: "Fermer la notification",
  removeNotification: "Retirer la notification",
  noNotifications: "Aucune notification",
  unreadNotification: "non lue",
  noNotificationsHint: "Les événements de l'app apparaîtront ici.",
  today: "Aujourd'hui",
  yesterday: "Hier",
  toneSuccess: "Succès",
  toneInfo: "Information",
  toneWarning: "Alerte",
  toneDanger: "Erreur",
  closeNotificationCenter: "Fermer les notifications",
  close: "Fermer",
  cancel: "Annuler",
  actionFailed: "L'action a échoué. Réessayez.",
  optional: "(facultatif)",
  requiredField: "Ce champ est obligatoire.",
  requiredChoice: "Choisissez une option.",
  requiredCheckbox: "Cochez cette case pour continuer.",
  requiredGroup: "Cochez au moins une case.",
  invalidEmail: "Saisissez une adresse de la forme nom@domaine.fr.",
  invalidUrl: "Saisissez une adresse web complète, qui commence par https://.",
  invalidValue: "Vérifiez cette valeur.",
  choose: "Choisir…",
  charCount: (n, max) => `${n} / ${max}`,
  requiredText: (l) => `Renseignez « ${l} ».`,
  requiredPick: (l) => `Choisissez une valeur pour « ${l} ».`,
  requiredTick: (l) => `Cochez « ${l} ».`,
  charsOver: (n) => `${num(n)} caractère${s(n)} en trop`,
  charsLeft: (n) => `${num(n)} caractère${s(n)} restant${s(n)}`,
  tooLong: (max) => `Saisissez ${num(max)} caractère${s(max)} au plus.`,
  errorSummary: (n) => `${n} erreur${s(n)} à corriger`,

  showChoices: "Afficher les choix",
  chosenItems: (l) => `${l} choisis`,
  removeItem: (l) => `Retirer ${l}`,
  addValue: (t) => `Ajouter « ${t} »`,
  typeMoreChars: (n) => `Tapez au moins ${n} caractères.`,
  resultsUnavailable: "Résultats indisponibles",
  noResults: "Aucun résultat",
  moreResults: (n) => (n === 1 ? "1 résultat supplémentaire, affinez la recherche" : `${n} résultats supplémentaires, affinez la recherche`),

  locale: "fr-FR",
  yes: "Oui",
  no: "Non",
  justNow: "à l'instant",
  emptyValue: "vide",

  itemCount: (n) => `${n} élément${n === "0" || n === "1" ? "" : "s"}`,
  rangeOf: (a, b, t) => `${a}–${b} sur ${t}`,
  shownOf: (n, t) => `${n} sur ${t}`,
  pagination: "Pagination",
  previousPage: "Page précédente",
  nextPage: "Page suivante",
  selectedCount: (n) => `${n} sélectionné${n === "1" ? "" : "s"}`,
  clearSelection: "Tout désélectionner",
  unsavedChanges: "Modifications non enregistrées",
  saving: "Enregistrement…",
  saved: "Enregistré",
  saveFailed: "L'enregistrement a échoué. Réessayez.",
  fixErrors: "Corrigez les champs signalés.",
  discardTitle: "Abandonner les modifications ?",
  discardMessage: "Les modifications non enregistrées seront perdues.",
  discard: "Abandonner",
  invalidNumber: "Saisissez un nombre.",
  numberTooSmall: (min) => `Saisissez un nombre supérieur ou égal à ${min}.`,
  numberTooLarge: (max) => `Saisissez un nombre inférieur ou égal à ${max}.`,
  settingsSections: "Rubriques des réglages",
  settingsSearch: "Rechercher un réglage",
  settingsBack: "Revenir",
  settingsToSee: (n) => `${num(n)} à voir`,
  settingOn: "Activé",
  settingOff: "Coupé",
  noSettingsFound: "Aucun réglage",
  backToSections: "Retour aux rubriques",
  settingsAdvanced: "Avancé",
  settingNotSaved: "Le réglage n'a pas été enregistré.",
  settingsProgress: (done, total) => `${num(done)} étape${s(done)} sur ${num(total)} faite${s(done)}`,
  settingsStepDone: "Fait",
  settingsStepCurrent: "À faire maintenant",
  settingsStepTodo: "À faire",
  settingsStepOptional: "Facultatif",
  shortcutNone: "Aucun",
  shortcutRecording: "Appuyez sur les touches…",
  shortcutHint: "Échap annule, Retour arrière retire le raccourci.",
  shortcutNeedsModifier: (key) => `Ajoutez ${key}, ou prenez une touche de fonction (F1 à F12).`,
  shortcutNeedsGlobalModifier: (key, alt) => `Ajoutez ${key} ou ${alt}, ou prenez une touche de fonction (F1 à F12).`,
  shortcutUsedBy: (name) => `Déjà pris par « ${name} ». Choisissez d'autres touches.`,
  shortcutReset: (label) => `Rétablir le raccourci par défaut de ${label}`,
  shortcutChange: (label) => `Changer le raccourci : ${label}`,
  settingsLoadError: "Impossible de charger ces réglages",
  settingsLoadErrorText: "Le service ne répond pas. Réessayez dans un instant.",
  loadingSettings: "Chargement des réglages",
  childrenLoadFailed: "Impossible de charger",
  noItems: "Aucun élément",
  expand: "Déplier",
  collapse: "Replier",
  moveItem: (l) => `Déplacer ${l}`,
  aboutItem: (l) => `À propos de ${l}`,
  eventTimelineLoading: (l) => `${l} en cours de chargement`,
  eventTimelineError: (l) => `${l} indisponible`,
  hueName: (h) => ({ steel: "Acier", blue: "Bleu", violet: "Violet", pink: "Rose", red: "Rouge", orange: "Orange", green: "Vert", teal: "Sarcelle" })[h],
  terminalDescription: "Terminal interactif : la saisie est envoyée au programme. Ctrl+Maj+C copie, Ctrl+V colle, F6 pour en sortir.",
  terminalReadOnlyDescription: "Terminal en lecture seule. F6 pour en sortir.",
  terminalOpening: "Ouverture du terminal…",
  terminalConnecting: "Connexion…",
  terminalOpen: "Connecté",
  terminalClosed: (r) => (r ? `Session terminée : ${r}` : "Session terminée"),
  terminalError: (r) => (r ? `Connexion interrompue : ${r}` : "Connexion interrompue"),
  terminalUnavailable: (r) => `Terminal indisponible : ${r}`,
  terminalLeave: "F6 pour sortir",
  terminalSize: "Taille",
  terminalReadOnly: "Lecture seule",
  selectionCopied: "Sélection copiée",
  copyFailed: "Copie impossible",

  logTools: "Outils du journal",
  logLevel: (l) => `Niveau : ${l}`,
  levelAll: "Tous",
  levelWarning: "Alertes",
  levelError: "Erreurs",
  levelAllLines: "Toutes les lignes",
  levelWarnings: "Alertes et erreurs",
  levelErrors: "Erreurs",
  logSearch: "le journal",
  matchOf: (i, n) => `${num(i)} sur ${num(n)}`,
  noMatchingLine: "Aucune ligne",
  previousMatch: "Résultat précédent",
  nextMatch: "Résultat suivant",
  followEnd: "Suivre la fin",
  wrapLines: "Retour à la ligne",
  showTimestamps: "Horodatage",
  errorList: "Liste des erreurs",
  sidePanel: "Panneau latéral",
  copyLog: "Copier le journal",
  copySelection: "Copier la sélection",
  copied: "Copié",
  lineCount: (n) => `${num(n)} ligne${s(n)}`,
  droppedLines: (n) => `${num(n)} plus ancienne${s(n)} oubliée${s(n)}`,
  errorCount: (n) => `${num(n)} erreur${s(n)}`,
  warningCount: (n) => `${num(n)} alerte${s(n)}`,
  logLive: "En direct",
  logEnded: "Terminé",
  followPaused: (n) => (n ? `Suivi en pause · ${num(n)} nouvelle${s(n)} ligne${s(n)}` : "Suivi en pause"),
  backToEnd: "Revenir à la fin",
  loadingLog: "Chargement du journal…",
  waitingLines: "En attente des premières lignes…",
  emptyLog: "Journal vide",
  noLineAtLevel: "Aucune ligne de ce niveau.",
  logErrors: "Erreurs du journal",
  errorsTitle: (n) => `Erreurs · ${num(n)}`,
  lineNumber: (n) => `Ligne ${num(n)}`,
  noErrors: "Aucune erreur relevée dans ce journal.",
  errorListLimit: (n) => `Seules les ${num(n)} premières erreurs sont listées.`,
  lineCut: " … ligne coupée à l'affichage",
  diffToolbar: "Affichage des différences",
  diffSideBySide: "Côte à côte",
  diffShowUnchanged: "Afficher les lignes inchangées",
  diffPrevious: "Changement précédent",
  diffNext: "Changement suivant",
  diffKeysHint: "F7 ou Alt+Flèche bas : changement suivant ; Maj+F7 ou Alt+Flèche haut : changement précédent.",
  diffAddedLine: "Ajoutée : ",
  diffRemovedLine: "Retirée : ",
  diffStat: (a, r) => `${a} ligne${s(a)} ajoutée${s(a)}, ${r} retirée${s(r)}`,
  diffChanges: (n) => `${n} changement${s(n)}`,
  diffNone: "Aucune différence",
  diffNoneText: "Les deux versions sont identiques.",
  diffBinary: "Fichier binaire",
  diffBinaryNotice: "Fichier binaire : contenu non comparé",
  diffEolNotice: (from, to) => `Fins de ligne converties : ${from} → ${to}`,
  diffNoEol: "sans fin de ligne",
  diffTruncated: "Diff coupé : la suite n'est pas affichée",
  diffUnchanged: (n) => `${n} ligne${s(n)} inchangée${s(n)}`,
  diffShowLines: (n) => `Afficher ${n} ligne${s(n)}`,
  diffUnchangedFrom: (n, line) => `${n} ligne${s(n)} inchangée${s(n)}, à partir de la ligne ${line}`,
  diffChangeAt: (i, total, before, after) =>
    `Changement ${i} sur ${total}` + [before ? ` : avant, ${before}` : "", after ? `${before ? " ;" : " :"} après, ${after}` : ""].join(""),
  diffLines: (from, to) => (from === to ? `ligne ${from}` : `lignes ${from} à ${to}`),
  diffFile: "Fichier",
  diffFileAdded: "Ajouté",
  diffFileDeleted: "Supprimé",
  diffFileRenamed: "Renommé",
  documentToolbar: "Affichage du document",
  pageOf: (n, t) => `Page ${n} / ${t}`,
  pageNumber: (n) => `Page ${n}`,
  documentPages: (l, n) => `${l}, ${n} page${s(n)}`,
  zoomIn: "Zoom avant",
  zoomOut: "Zoom arrière",
  fitWidth: "Ajuster à la largeur",
  fitPage: "Page entière",
  pageTools: "Outils de la page",
  zoomPercent: (n) => `${n} %`,
  download: "Télécharger",
  readingDocument: "Lecture du document…",
  documentUnreadable: "Document illisible",
  documentReadFailed: "Le fichier n'a pas pu être lu.",
  pdfPassword: "Ce PDF est protégé par un mot de passe.",
  pdfInvalid: "Ce fichier n'est pas un PDF valide, ou il est abîmé.",
  pdfUnavailable: "Aperçu PDF indisponible dans cette app.",
  officeUnavailable: "Aperçu Word, Excel et PowerPoint indisponible dans cette app.",
  officeInvalid: "Ce fichier est abîmé, ou son contenu ne se lit pas.",
  officePassword: "Ce document est protégé par un mot de passe.",
  pageTotal: (n) => `${num(n)} page${s(n)}`,
  slideTotal: (n) => `${num(n)} diapositive${s(n)}`,
  sheetTotal: (n) => `${num(n)} feuille${s(n)}`,
  mediaPause: "Pause",
  mediaUnreadable: "Ce poste ne sait pas lire ce fichier.",
  narrationMuted: "Son coupé",
  narrationPaused: "En pause",
  slideOf: (n, t) => `Diapositive ${n} / ${t}`,
  documentSlides: (l, n) => `${l}, ${n} diapositive${s(n)}`,
  sheetList: "Feuilles du classeur",
  sheetTruncated: (r, c) => `Aperçu limité aux ${r.toLocaleString("fr-FR")} premières lignes et ${c} premières colonnes.`,
  unsupportedFormat: "Format non pris en charge",
  unsupportedFormatText: (k) => `Ce type de fichier (${k}) ne s'affiche pas ici.`,
  unknownFormat: "inconnu",
  imagesHidden: (n) => (n > 1 ? `${n} images masquées.` : "1 image masquée."),
  showImages: "Afficher les images",
  editValue: (l) => `Modifier « ${l} »`,
  stepDone: "fait",
  stepError: "erreur",
  formSteps: "Étapes du formulaire",
  recapStep: "Récapitulatif",
  edit: "Modifier",
  copyBlock: "Copier le bloc",
  blockCopied: "Bloc copié",
  table: "Tableau",
  taskDone: "Fait",
  taskTodo: "À faire",
  image: "Image",
  formatting: "Mise en forme",
  heading: (n) => `Titre ${n}`,
  bold: "Gras",
  italic: "Italique",
  inlineCode: "Code",
  link: "Lien",
  bulletList: "Liste à puces",
  orderedList: "Liste numérotée",
  quote: "Citation",
  preview: "Aperçu",
  nothingToPreview: "Rien à afficher",
  imageUploading: (n) => `Envoi de ${n}…`,
  imageNotAdded: (n) => `Image non ajoutée : ${n}`,
  linkTextPlaceholder: "texte",
  linkUrlPlaceholder: "adresse",
  loginTitle: "Connexion",
  loginIdentifier: "Adresse e-mail ou identifiant",
  loginPassword: "Mot de passe",
  loginShowPassword: "Afficher le mot de passe",
  loginRemember: "Se souvenir de moi",
  loginForgot: "Mot de passe oublié ?",
  loginSubmit: "Se connecter",
  loginOr: "ou",
  loginFailed: "La connexion a échoué. Réessayez.",
  loginIdentifierMissing: "Saisissez votre adresse e-mail ou votre identifiant.",
  loginPasswordMissing: "Saisissez votre mot de passe.",
  loginProviders: "Autres moyens de connexion",
  selectAllMatching: (n) => `Sélectionner les ${n} éléments`,
  allSelectedCount: (n) => `${n} éléments sélectionnés`,
  clearAllSelection: "Effacer la sélection",
  columns: "Colonnes",
  sort: "Trier",
  sortAscending: "Croissant",
  sortDescending: "Décroissant",
  rowsPerPage: "Lignes par page",
  pageOfPages: (p, n) => `Page ${p} sur ${n}`,
  modified: "modifié",
  skipToContent: "Aller au contenu",
  forbiddenList: "Vous n'avez pas accès à cette liste",
  forbiddenItem: "Vous n'avez pas accès à cet élément",
  forbiddenText: "Demandez l'accès à un administrateur.",
  requestAccess: "Demander l'accès",
  openCalendar: "Ouvrir le calendrier",
  previousMonth: "Mois précédent",
  nextMonth: "Mois suivant",
  previousYear: "Année précédente",
  nextYear: "Année suivante",
  pickMonthYear: (c) => `${c}, choisir le mois et l'année`,
  backToDays: (y) => `${y}, revenir aux jours`,
  datePresets: "Raccourcis de période",
  dateTooEarly: (min) => `Choisissez une date à partir du ${min}.`,
  dateTooLate: (max) => `Choisissez une date jusqu'au ${max}.`,
  dateUnavailable: "Cette date n'est pas disponible. Choisissez-en une autre.",
  dateRangeReversed: "La date de fin doit suivre la date de début.",
  increase: "Augmenter",
  decrease: "Diminuer",
  numberRange: (min, max) => `Saisissez une valeur de ${min} à ${max}.`,
  numberMin: (min) => `Saisissez une valeur d'au moins ${min}.`,
  numberMax: (max) => `Saisissez une valeur de ${max} au plus.`,
  numberStep: (step) => `Saisissez une valeur par pas de ${step}.`,
  closeAlert: "Fermer le message",
  fileDropHere: (multiple) => (multiple ? "Déposez des fichiers ici ou" : "Déposez un fichier ici ou"),
  fileChoose: (multiple) => (multiple ? "choisir des fichiers" : "choisir un fichier"),
  fileHint: (types, max) => [types, max ? `${max} au plus` : ""].filter(Boolean).join(", "),
  fileKind: (k) => ({ image: "image", video: "vidéo", audio: "audio", text: "texte" })[k],
  fileTypeRejected: (t) => `Type non accepté : ${t}.`,
  fileTooLarge: (size, max) => `Fichier trop lourd : ${size}, ${max} au plus.`,
  fileOnlyOne: "Un seul fichier à la fois.",
  fileList: "Fichiers",
  filesRejected: "Fichiers refusés",
  fileStatusPending: "En attente",
  fileStatusUploading: (p) => (p ? `Envoi : ${p}` : "Envoi en cours"),
  fileStatusDone: "Envoyé",
  fileStatusError: "L'envoi a échoué.",
  fileUploadingName: (n) => `Envoi de ${n}`,
  fileAnnounce: (n, status) => `${n} : ${status}`,
  retryFile: (n) => `Réessayer ${n}`,
  cardDeltaTone: (t) => (t === "positive" ? "favorable" : "défavorable"),
  splitMoreOptions: (l) => `Plus d'options pour ${l}`,
  sliderMinimum: "Minimum",
  sliderMaximum: "Maximum",
  colorHex: "Code hexadécimal",
  colorOther: "Une autre couleur",
  colorName: (k) =>
    ({ blue: "Bleu", orange: "Orange", green: "Vert", yellow: "Jaune", pink: "Rose", darkGreen: "Vert foncé", violet: "Violet", red: "Rouge" })[k],
  colorLowContrast: (r) => `Contraste trop faible avec le texte : ${r} pour 1, 4,5 pour 1 au moins.`,
  codeProgress: (n, total) => `${n} sur ${total}`,
  codeIncomplete: (n, numeric) => `Saisissez les ${n} ${numeric ? "chiffres" : "caractères"} du code.`,
  usageContext: "Contexte utilisé",
  usagePanel: "Limites d'usage",
  usageSeeAll: "Tout voir",
  usageResetsAt: (date) => `Remise à zéro ${date}`,
  usageLevel: (tone) => (tone === "danger" ? "Critique" : "Élevé"),
  usageValueText: (percent, level) => (level ? `${percent} (${level})` : percent),
  usageRingName: (label, valueText) => `${label} : ${valueText}`,
  keyEscape: "Échap",
  keySpace: "Espace",
  keyCaps: "Verr",
  jobRun: (t) => `Lancer ${t}`,
  jobAgain: (t) => `Recommencer ${t}`,
  jobPause: (t) => `Mettre en pause ${t}`,
  jobResume: (t) => `Reprendre ${t}`,
  jobRemove: (t) => `Enlever ${t}`,
  jobStopping: "S'arrête",
  jobPaused: "En pause",
  usedBy: (n) => `Utilisé par ${n}`,
  copyCommand: (c) => `Copier ${c}`,
  programChecking: "Vérification",
  programMissing: "Introuvable",
  programOutdated: (v, n) => `Version ${v}, il faut la ${n}`,
  programDone: "C'est fait",
  programChoose: "Choisir le programme",
  programChosen: "choisi par vous",
  programReset: "Reprendre celui de l'ordinateur",
  programAbsent: "Pas encore sur cet ordinateur",
  programSetup: "Tapez cette commande dans un terminal",
  programUnreachable: "Ne répond pas",
  programSite: "Ouvrir son site",
  folderOpen: (t) => `Ouvrir ${t}`,
  folderCurrent: "Ouvert",
  folderName: "Nom",
  folderContents: (n) => `Contient ${n}`,
  accessRemove: (a, o) => `Retirer ${a} à ${o}`,
  voicePlay: "Écouter",
  voiceStop: "Arrêter la lecture",
  meetingLive: "En direct",
  meetingOpening: "J’ouvre le micro",
  meetingListening: "J’écoute",
  meetingSeparating: "Je reconnais les voix",
  meetingStop: "Arrêter",
  meetingExpand: "Afficher en grand",
  meetingView: "Vue",
  meetingSummary: "Compte rendu",
  meetingTranscript: "Transcription",
  meetingPhrases: "Phrases",
  meetingMissing: "Pas transcrit",
  meetingUnknownVoice: "Voix pas encore reconnue",
  meetingFresh: (n) => n > 1 ? `${num(n)} nouvelles phrases` : "1 nouvelle phrase",
  meetingBackToLive: "Revenir au direct",
  meetingWho: (n) => `Qui est ${n} ?`,
  meetingNameVoice: (n) => `${n} : nommer`,
  meetingName: "Nommer",
  meetingNewName: "Nouveau nom",
  meetingKeepVoice: "Garder sa voix",
  meetingDecisions: "Décisions",
  meetingActions: "Actions",
  meetingWriting: "Rédaction du compte rendu",
  meetingMuted: "Micro sans son",
  composerMessage: "Message",
  composerAdd: "Ajouter au message",
  composerAttachFiles: "Joindre des fichiers…",
  composerSend: "Envoyer",
  composerSendNow: "Envoyer maintenant",
  composerResume: "Relancer",
  composerStop: "Arrêter",
  composerQueueHint: (keys) => `${keys} pour mettre en file`,
  composerDropHere: "Déposez vos fichiers ici",
  composerListening: "Dictée en cours",
  mentionSearching: "Recherche…",
  mentionEmpty: "Aucun résultat",
  mentionError: "Recherche indisponible. Fermez puis réessayez.",
  mentionSuggestions: (l) => `Suggestions : ${l}`,
  queueLabel: (n) => `${n} message${s(n)} en file`,
  queueMoved: (p, n) => `Message déplacé en position ${p} sur ${n}`,
  sectionMove: (t, p, n) => `Déplacer la section ${t}, position ${p} sur ${n}`,
  sectionMoved: (t, p, n) => `Section ${t} déplacée en position ${p} sur ${n}`,
  dragHandleHint: "Espace pour saisir, flèches pour déplacer, Entrée pour déposer, Échap pour annuler",
  dragLifted: "Saisi. Flèches pour déplacer, Entrée pour déposer, Échap pour annuler.",
  dragDropped: "Déposé.",
  dragCancelled: "Déplacement annulé.",
  renameItem: (t) => `Renommer ${t}`,
  renameField: (t) => `Nom de ${t}`,
  queueWaiting: "En file : part à la fin de l'étape en cours",
  queueEdit: (n) => `Modifier le message ${n}`,
  queueRemove: (n) => `Retirer le message ${n}`,
  queueSendNow: (n) => `Envoyer le message ${n} maintenant`,
  queueCardHint: "Glisser ou Alt + flèches haut et bas pour déplacer, Entrée pour modifier",
  queueCardEditHint: "Entrée pour modifier",
  attachmentList: "Pièces jointes",
  attachmentPastedText: (n) => `Texte collé ${n}`,
  attachmentTextSummary: (l, c) => `${l} · ${c} caractères`,
  attachmentView: (l) => `Voir ${l}`,
  attachmentContent: (l) => `Contenu de ${l}`,
  attachmentPending: (n) => `Préparation de ${n}`,
  attachmentError: (n) => `${n} n'a pas pu être joint.`,
  imageEnlarge: (a) => `Agrandir ${a}`,
  imageLoading: (a) => `Chargement de ${a}`,
  imageUnavailable: "Image indisponible",
  imageRetry: (a) => `Réessayer ${a}`,
  imagePrevious: "Image précédente",
  artifactPrevious: "Page précédente",
  artifactNext: "Page suivante",
  artifactPosition: (n, total) => `${n} / ${total}`,
  artifactFirst: "Première page",
  artifactLast: "Dernière page",
  artifactFullscreen: "Plein écran",
  artifactExitFullscreen: "Quitter le plein écran",
  artifactUpdating: "Mise à jour du document…",
  imageNext: "Image suivante",
  imagePosition: (n, t) => `${n} / ${t}`,
  imageMore: (n) => `+ ${n}`,
  imageMoreLabel: (n, g) => (n > 1 ? `Voir ${n} autres images de ${g}` : `Voir 1 autre image de ${g}`),
  transcriptLabel: "Conversation",
  transcriptNewMessages: "Nouveaux messages",
  transcriptMarks: "Vos messages",
  transcriptToBottom: "Revenir en bas",
  chatPageDropHere: "Déposez les fichiers pour les joindre",
  sourcesLabel: "Sources",
  sourceName: (n, t, d) => `Source ${n} : ${t}${d ? `, ${d}` : ""}`,
  suggestionsLabel: "Suggestions",
  listPageDropHere: "Déposez les fichiers pour les ajouter",
  pageDropHere: "Déposez les fichiers pour les ajouter",
  messageYou: "Vous",
  messageContext: "Contexte ajouté au message",
  messageAssistant: "Assistant",
  messageActions: "Actions du message",
  messageCopy: "Copier le message",
  messageCopied: "Copié",
  messageQuote: "Citer dans la réponse",
  messageRetry: "Relancer le message",
  messageFork: "Repartir d'ici",
  messageEdit: "Modifier le message",
  messageEditCancel: "Annuler",
  messageEditSend: "Envoyer",
  messageSendNow: "Envoyer maintenant",
  messageRemove: "Retirer le message",
  activityRunning: "En cours",
  activityDone: "Terminé",
  activityFailed: "Échec",
  activityStopped: "Arrêté",
  activityFailures: (n) => `${n} échec${s(n)}`,
  activityOutput: "Sortie",
  activityWritten: "Texte écrit",
  activityChecks: (ok, ko) => `${ok} essai${s(ok)} réussi${s(ok)}, ${ko} en échec`,
  activityDetail: (t) => `Détail de ${t}`,
  activityToggle: (t) => `Sortie de ${t}`,
  activityAttachments: (t) => `Pièces de ${t}`,
  // Pendant le travail, « 7 outils · 2 en cours » : tous ne sont pas encore exécutés (D-390).
  activityGroup: (n, r, f, a) =>
    [r ? `${n} outil${s(n)}` : `${n} outil${s(n)} exécuté${s(n)}`, r ? `${r} en cours` : "", f ? `${f} en échec` : "", a ? `${a} arrêté${s(a)}` : ""].filter(Boolean).join(" · "),
  workDuration: (t) =>
    t < 60 ? `${t} s` : t < 3600 ? `${Math.floor(t / 60)} min ${t % 60} s` : `${Math.floor(t / 3600)} h ${Math.floor((t % 3600) / 60)} min ${t % 60} s`,
  workThinking: "Réflexion en cours",
  tasksLabel: "Tâches en arrière-plan",
  tasksEmpty: "Aucune tâche en cours",
  taskStop: (t) => `Arrêter ${t}`,
  taskFailed: "En échec",
  taskStopped: "Arrêtée",
  tasksFinished: (n) => `${n} terminée${s(n)}`,
  tasksFailed: (n) => `${n} en échec`,
  activityRun: (t) => `Lancer maintenant : ${t}`,
  activityEmpty: "Rien pour l'instant",
  activityList: "En cours et à venir",
  activityFiles: "Fichiers produits",
  activitySeeAll: "Tout voir",
  profileMission: "Mission",
  profileColor: "Couleur",
  profileHour: (t) => `Heure de ${t}`,
  profileAdd: "Ajouter",
  profileAddRule: "Ajouter une règle",
  profileRule: (n) => `Règle ${n}`,
  workTool: (name) => `Outil en cours : ${name}`,
  workWriting: "Rédaction en cours",
  workApproval: "Autorisation requise",
  workWorking: "Travail en cours",
  workSince: (d) => `depuis ${d}`,
  workSummary: (d, n) => `A travaillé pendant ${d} · ${n} outil${n === 1 ? " appelé" : "s appelés"}`,
  agentOpen: "Ouvrir l'agent",
  agentNatureInfo: "Information",
  agentNatureTask: "Consigne",
  agentOpenNamed: (name) => `Ouvrir ${name}`,
  agentNatureQuestion: "Question",
  agentNatureAnswer: "Réponse",
  agentNatureDecision: "Décision attendue",
  agentMessageTo: "à",
  agentReplyLabel: (f) => `Votre réponse à ${f}`,
  agentReplyPlaceholder: "Votre réponse…",
  agentReply: "Répondre",
  agentExchange: "Échange",
  agentExchangeAnd: "et",
  agentExchangeCount: (n) => `${num(n)} message${s(n)}`,
  agentExchangeStop: (a, b) => `Arrêter l'échange entre ${a} et ${b}`,
  agentReportFrom: "Retour de",
  agentReportSuccess: "Réussi",
  agentReportPartial: "Partiel",
  agentReportFailed: "Échec",
  agentReportStopped: "Arrêté",
  agentReportTools: (n) => `${num(n)} outil${s(n)}`,
  agentReportQuestions: "Questions à résoudre",
  agentReportDeliveries: "Commits et pull requests",
  agentReportCommit: "Commit",
  agentReportPullRequest: "Pull request",
  agentReportArtifacts: "Pièces produites",
  agentReportResume: "Reprendre",
  agentReportBatch: (n) => `Comptes rendus de ${num(n)} agent${s(n)}`,
  choiceQuestion: "Question de l'agent",
  choicePermission: "Autorisation demandée",
  choiceOptions: "Réponses proposées",
  choiceOther: "Autre réponse…",
  choiceReply: "Répondre…",
  choiceAnswer: "Votre réponse",
  choiceSend: "Envoyer",
  choiceCancel: "Annuler",
  floatingListening: "Écoute en cours",
  floatingBody: "Texte préparé",
  floatingSpeaking: "Réponse à voix haute",
  floatingThinking: "Réflexion en cours…",
  floatingMessage: "Votre message",
  floatingUndo: "Annuler",
  floatingUndoCountdown: (label, seconds) => `${label} · ${num(seconds)} s`,
  floatingPending: (n) => `${num(n)} autre${s(n)} question${s(n)} en attente`,
  floatingItems: "Éléments proposés",
  floatingChoices: "Choix proposés",
  floatingClose: "Fermer",
  floatingAgents: "Agents",
  floatingAnswerTarget: (name) => `Confié à ${name}`,
  floatingAgentWorks: (name) => `${name}, au travail`,
  floatingAgentFailed: (name) => `${name}, en échec`,
  floatingTasksOf: (name) => `Tâches de ${name}`,
  floatingTaskRunning: "En cours",
  floatingTaskWaiting: "En attente",
  floatingNoTask: "Aucune tâche en cours",
  floatingOpenAgent: (name) => `Ouvrir le fil de ${name}`,
  floatingActivityElapsed: (minutes) =>
    minutes < 1 ? "À l'instant" : minutes < 60 ? `Depuis ${num(minutes)} min` : `Depuis ${num(Math.floor(minutes / 60))} h ${String(minutes % 60).padStart(2, "0")}`,
  companionOpen: "Ouvrir au centre de l'écran",
  companionStack: "Notifications",
  companionToSee: (n) => `${num(n)} à voir`,
  companionRank: (at, n) => `${num(at)} sur ${num(n)}`,
  companionList: "Voir la liste",
  companionBack: "Revenir à la pile",
  companionPrevious: "Précédente",
  companionNext: "Suivante",
  companionCloseAll: "Tout fermer",
  companionReplyHint: "Votre réponse, puis Entrée",
  companionMore: (n) => (n > 1 ? `+ ${num(n)} autres` : "+ 1 autre"),
  companionOption: (letter, text) => `Option ${letter} : ${text}`,
  companionExcerpt: (time) => `Voir ce passage, ${time}`,
  markdownReplay: "Réécouter",
  markSource: (source) => `repris de : ${source}`,
  overlayCloseAsk: "Fermer, la question reste en attente",
  overlaySources: "Sources",
  overlaySourcesLine: (label, items) => `${label} : ${items}`,
  sheetFrom: "De",
  sheetTo: "À",
  sheetCc: "Copie",
  sheetBcc: "Copie cachée",
  sheetAddresses: "Adresses",
  sheetRecipients: (names) => `à ${names}`,
  sheetCopies: (count) => `+ ${num(count)} en copie`,
  sheetEarlier: "Messages précédents",
  sheetItems: "Contenus à lire",
  planStep: (rank, total, label) => `Étape ${num(rank)} sur ${num(total)} : ${label}`,
  planSteps: "Étapes du plan",
  planPending: "À faire",
  planRunning: "En cours",
  planDone: "Faite",
  planPaused: "Arrêté",
  planResume: "Reprendre",
  languageLabel: "Langue",
  textScaleLabel: "Taille du texte",
  themeLabel: "Thème",
  themeEditor: "Éditeur de thème",
  themeStartFrom: "Partir du thème",
  themeName: "Nom du thème",
  themePreviewMode: "Aperçu",
  themeLight: "Clair",
  themeDark: "Sombre",
  themeColors: "Couleurs",
  themeAccent: "Accent",
  themeSurface: "Fond principal",
  themeSurfaceSide: "Fond secondaire",
  themeSideBg: "Fond du menu",
  themeSideFg: "Texte du menu",
  themeShape: "Forme et texte",
  themeFont: "Police",
  themeFontSystem: "Par défaut",
  themeFontMono: "Chasse fixe",
  themeHeadingWeight: "Graisse des titres",
  themeWeightMedium: "Moyenne",
  themeWeightSemibold: "Demi-grasse",
  themeWeightBold: "Grasse",
  themeSignature: "Détails",
  themeTabs: "Onglet actif",
  themeTabsPill: "Pastille",
  themeTabsUnderline: "Souligné",
  themeNavIndicator: "Entrée active du menu",
  themeNavFill: "Fond",
  themeNavBar: "Fond et barre",
  themeTableHeader: "En-tête de tableau",
  themeTablePlain: "Sans fond",
  themeTableTinted: "Teinté",
  themeButtonSecondary: "Bouton secondaire",
  themeButtonFill: "Plein",
  themeButtonOutline: "Contour",
  themeFocusRing: "Anneau de focus",
  themeFocusThin: "Fin",
  themeFocusThick: "Épais",
  themePreview: "Aperçu du thème",
  themeSampleTitle: "Rapports",
  themeSampleText: "Texte secondaire d'exemple",
  themeSampleNav: (i) => ["Accueil", "Rapports", "Réglages"][i] ?? "",
  themeSampleTabs: (i) => ["Tous", "Les miens"][i] ?? "",
  themeSampleColumns: (i) => ["Nom", "État"][i] ?? "",
  themeSampleRows: (i) => ["Rapport annuel", "Budget"][i] ?? "",
  themeSampleStatus: "En cours",
  themeSamplePrimary: "Enregistrer",
  themeSampleSecondary: "Annuler",
  themeSampleLink: "Voir le détail",
  themeSavable: "Les contrastes sont suffisants : le thème peut être enregistré.",
  themeNotSavable: (n) => `${n} contraste${n > 1 ? "s" : ""} insuffisant${n > 1 ? "s" : ""} : corrigez-le${n > 1 ? "s" : ""} pour enregistrer le thème.`,
  themeAccentInvalid: "Couleur illisible : saisissez une valeur au format #rrggbb.",
  themeAccentWhiteText: (r) => `Le texte blanc sur l'accent n'atteint que ${r}:1 (4,5:1 requis). Choisissez un accent plus foncé.`,
  themeAccentDarkText: (r) => `En mode sombre, l'accent éclairci sur le fond n'atteint que ${r}:1 (4,5:1 requis).`,
  themeAccentDarkFg: (r) => `En mode sombre, le texte sur l'accent n'atteint que ${r}:1 (4,5:1 requis).`,
  themeParseNotObject: "Le fichier n'est pas un thème : un objet JSON est attendu.",
  themeParseNoName: "Le thème n'a pas de nom (« name »).",
  themeParseUnknown: (k) => `« ${k} » inconnu : ignoré.`,
  themeParseRejected: (k) => `Valeur refusée pour « ${k} » : seules les couleurs, longueurs et polices simples sont acceptées.`,
  themePresetNames: { neutre: "Neutre", "contraste-eleve": "Contraste élevé", ardoise: "Ardoise", sable: "Sable", foret: "Forêt" },
  statusTileSuccess: "conforme",
  statusTileWarning: "à vérifier",
  statusTileDanger: "en échec",
  statusTileNeutral: "inconnu",
  statusTileState: (label, state) => `${label} : ${state}`,
  statusTileNoEnvironment: "aucun environnement",
};
