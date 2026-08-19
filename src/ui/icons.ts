/**
 * Central icon registry.
 *
 * The app used to rely on PrimeIcons (`pi pi-*` class names) together with
 * PrimeVue components. Both were replaced by Nuxt UI components and
 * `@hugeicons/core-free-icons`.
 *
 * Nuxt UI's `UIcon` renders `<component :is="name" />` whenever `name` is not
 * a string, and every Nuxt UI component that accepts an `icon` prop forwards it
 * to `UIcon`. HugeIcons icon data is *not* a component though, so we wrap it
 * once here into a tiny functional component (`hugeIcon()`), which can then be
 * passed anywhere Nuxt UI expects an icon (`UButton :icon`, `UDropdownMenu`
 * item `icon`, `UTabs` item `icon`, ...).
 */
import { h, type Component } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import {
  AccountSetting01Icon,
  Add01Icon,
  AddIcon,
  ArrowDataTransferVerticalIcon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowTurnBackwardIcon,
  ArrowUp01Icon,
  BackwardIcon,
  BanIcon,
  BarChartIcon,
  BookOpen01Icon,
  Bookmark02Icon,
  Calendar03Icon,
  Cancel01Icon,
  CircleIcon,
  ClipboardCheckIcon,
  ClipboardCopyIcon,
  Clock01Icon,
  CloudUploadIcon,
  ColorsIcon,
  Comment01Icon,
  ComputerIcon,
  Copy01Icon,
  CreditCardIcon,
  Crown02Icon,
  DashboardSquare01Icon,
  Delete02Icon,
  Doc01Icon,
  DoorIcon,
  Download01Icon,
  EraserIcon,
  FileCheckIcon,
  FileEditIcon,
  FilterIcon,
  ForwardIcon,
  FullScreenIcon,
  GitBranchIcon,
  Github01Icon,
  GlobalIcon,
  HandIcon,
  HeartIcon,
  InboxIcon,
  InformationCircleIcon,
  LaughingIcon,
  Layers01Icon,
  LayoutGridIcon,
  LayoutIcon,
  LayoutTwoColumnIcon,
  LayoutTwoRowIcon,
  Link01Icon,
  LinkSquare02Icon,
  ListSettingIcon,
  ListViewIcon,
  Loading03Icon,
  LockIcon,
  LockKeyIcon,
  LoginSquare01Icon,
  Logout01Icon,
  LogoutSquare01Icon,
  MailReply01Icon,
  Menu01Icon,
  Message01Icon,
  MessageCancel01Icon,
  MessageMultiple01Icon,
  MessageNotification01Icon,
  MessageQuestionIcon,
  Mic01Icon,
  MicOff01Icon,
  Minimize01Icon,
  MinusSignIcon,
  Moon02Icon,
  MoreHorizontalIcon,
  MoreVerticalIcon,
  Notification03Icon,
  PaintBoardIcon,
  PartyIcon,
  PencilEdit02Icon,
  PencilIcon,
  PinIcon,
  PinOffIcon,
  PlayCircleIcon,
  PlayIcon,
  PlusSignIcon,
  PlusSignSquareIcon,
  PowerOffIcon,
  PresentationBarChart01Icon,
  QrCodeIcon,
  QuestionIcon,
  Quiz01Icon,
  RecordIcon,
  RefreshIcon,
  Search01Icon,
  SentIcon,
  Settings01Icon,
  Settings02Icon,
  Share01Icon,
  ShieldUserIcon,
  SidebarRight01Icon,
  SignalFull02Icon,
  SignalLow02Icon,
  SignalMedium02Icon,
  SlidersHorizontalIcon,
  SmartPhone01Icon,
  SmileIcon,
  SortByDown01Icon,
  SquareIcon,
  SquareUnlock02Icon,
  StickyNote01Icon,
  StopCircleIcon,
  Sun02Icon,
  Sun03Icon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  Tick02Icon,
  TickDouble01Icon,
  TranslateIcon,
  TwitterIcon,
  Upload01Icon,
  UserAdd01Icon,
  UserIcon,
  UserMinus01Icon,
  UserMultipleIcon,
  UserRemove01Icon,
  Video01Icon,
  VideoOffIcon,
  ViewIcon,
  ViewOffIcon,
  VolumeHighIcon,
  VolumeLowIcon,
  VolumeOffIcon,
  WhiteboardIcon,
  Wifi01Icon,
  WirelessCloudAccessIcon,
  YoutubeIcon
} from '@hugeicons/core-free-icons'

export {
  AccountSetting01Icon,
  Add01Icon,
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  BanIcon,
  BarChartIcon,
  Bookmark02Icon,
  Cancel01Icon,
  CircleIcon,
  CloudUploadIcon,
  ColorsIcon,
  Comment01Icon,
  ComputerIcon,
  Copy01Icon,
  DashboardSquare01Icon,
  Delete02Icon,
  Doc01Icon,
  Download01Icon,
  FileCheckIcon,
  FileEditIcon,
  FullScreenIcon,
  GitBranchIcon,
  Github01Icon,
  GlobalIcon,
  HeartIcon,
  InboxIcon,
  LayoutGridIcon,
  Link01Icon,
  LinkSquare02Icon,
  ListViewIcon,
  Loading03Icon,
  LockIcon,
  LockKeyIcon,
  Logout01Icon,
  LogoutSquare01Icon,
  MailReply01Icon,
  Menu01Icon,
  MessageMultiple01Icon,
  Mic01Icon,
  MicOff01Icon,
  MinusSignIcon,
  Moon02Icon,
  MoreHorizontalIcon,
  MoreVerticalIcon,
  PencilEdit02Icon,
  PencilIcon,
  PinIcon,
  PlayCircleIcon,
  PlusSignIcon,
  PowerOffIcon,
  QrCodeIcon,
  QuestionIcon,
  Quiz01Icon,
  RefreshIcon,
  Search01Icon,
  SentIcon,
  Settings02Icon,
  Share01Icon,
  SlidersHorizontalIcon,
  SmartPhone01Icon,
  SmileIcon,
  SquareUnlock02Icon,
  StickyNote01Icon,
  Sun03Icon,
  ThumbsUpIcon,
  Tick02Icon,
  TickDouble01Icon,
  TranslateIcon,
  TwitterIcon,
  Upload01Icon,
  UserAdd01Icon,
  UserIcon,
  UserMultipleIcon,
  Video01Icon,
  ViewIcon,
  ViewOffIcon,
  VolumeHighIcon,
  VolumeOffIcon,
  WhiteboardIcon,
  Wifi01Icon,
  YoutubeIcon,
  ArrowDataTransferVerticalIcon
}

export type HugeIconData = Parameters<typeof HugeiconsIcon>[0]['icon']

const cache = new WeakMap<object, Component>()

/**
 * Wrap raw HugeIcons data into a renderable component usable by Nuxt UI's
 * `icon` props (`UButton`, `UDropdownMenu` items, `UTabs` items, ...).
 */
export function hugeIcon(icon: any, size = 16, strokeWidth = 1.8): Component {
  const key = icon as object
  if (typeof key === 'object' && key !== null && cache.has(key)) {
    return cache.get(key)!
  }
  const cmp: Component = () => h(HugeiconsIcon, { icon, size, strokeWidth })
  if (typeof key === 'object' && key !== null) {
    cache.set(key, cmp)
  }
  return cmp
}

/** Legacy PrimeIcons class name → HugeIcons data. */
const piMap: Record<string, any> = {
  'angle-down': ArrowDown01Icon,
  'angle-left': ArrowLeft01Icon,
  'angle-right': ArrowRight01Icon,
  'angle-up': ArrowUp01Icon,
  'arrow-up': ArrowUp01Icon,
  ban: BanIcon,
  bars: Menu01Icon,
  blank: CircleIcon,
  bookmark: Bookmark02Icon,
  'chart-bar': BarChartIcon,
  check: Tick02Icon,
  'chevron-down': ArrowDown01Icon,
  'chevron-left': ArrowLeft01Icon,
  'chevron-right': ArrowRight01Icon,
  'chevron-up': ArrowUp01Icon,
  'circle-fill': CircleIcon,
  clone: Copy01Icon,
  close: Cancel01Icon,
  'cloud-upload': CloudUploadIcon,
  cog: Settings02Icon,
  comment: Comment01Icon,
  comments: MessageMultiple01Icon,
  'code-branch': GitBranchIcon,
  copy: Copy01Icon,
  'credit-card': BarChartIcon,
  desktop: ComputerIcon,
  download: Download01Icon,
  'ellipsis-h': MoreHorizontalIcon,
  'ellipsis-v': MoreVerticalIcon,
  'external-link': LinkSquare02Icon,
  eye: ViewIcon,
  'eye-slash': ViewOffIcon,
  'face-smile': SmileIcon,
  'file-check': FileCheckIcon,
  'file-edit': FileEditIcon,
  'file-word': Doc01Icon,
  github: Github01Icon,
  globe: GlobalIcon,
  heart: HeartIcon,
  inbox: InboxIcon,
  language: TranslateIcon,
  link: Link01Icon,
  list: ListViewIcon,
  lock: LockIcon,
  'lock-open': SquareUnlock02Icon,
  microphone: Mic01Icon,
  microsoft: DashboardSquare01Icon,
  minus: MinusSignIcon,
  'note-sticky': StickyNote01Icon,
  palette: ColorsIcon,
  'pen-to-square': PencilEdit02Icon,
  pencil: PencilIcon,
  phone: SmartPhone01Icon,
  'play-circle': PlayCircleIcon,
  plus: PlusSignIcon,
  'power-off': PowerOffIcon,
  qrcode: QrCodeIcon,
  question: QuestionIcon,
  refresh: RefreshIcon,
  reply: MailReply01Icon,
  search: Search01Icon,
  send: SentIcon,
  'share-alt': Share01Icon,
  'sign-out': Logout01Icon,
  'sliders-h': SlidersHorizontalIcon,
  spinner: Loading03Icon,
  'spinner-dotted': Loading03Icon,
  'th-large': LayoutGridIcon,
  thumbtack: PinIcon,
  times: Cancel01Icon,
  trash: Delete02Icon,
  twitter: TwitterIcon,
  unlock: LockKeyIcon,
  upload: Upload01Icon,
  user: UserIcon,
  'user-plus': UserAdd01Icon,
  users: UserMultipleIcon,
  video: Video01Icon,
  'volume-off': VolumeOffIcon,
  'volume-up': VolumeHighIcon,
  wifi: Wifi01Icon,
  youtube: YoutubeIcon,
}

/**
 * Resolve a legacy PrimeIcons name (`'pi pi-user'`, `'pi-user'` or `'user'`)
 * to renderable HugeIcons data.
 */
export function piIconData(name?: string): any | undefined {
  if (!name) return undefined
  const key = name.replace(/(^|\s)pi(\s|-)/g, ' ').trim().replace(/^pi-/, '')
  return piMap[key]
}

/** Same as `piIconData` but already wrapped for Nuxt UI `icon` props. */
export function piIcon(name?: string, size = 16): Component | undefined {
  const data = piIconData(name)
  return data ? hugeIcon(data, size) : undefined
}

/**
 * Legacy Lucide class name (`'i-lucide-mic-off'`) → HugeIcons data.
 *
 * Some pre-existing components still describe their icons with Iconify-style
 * `i-lucide-*` strings, but the `@iconify-json/lucide` collection is not
 * installed, so those names resolve to nothing. Mapping them onto HugeIcons
 * keeps a single icon set across the whole app.
 */
const lucideMap: Record<string, any> = {
  'arrow-down': ArrowDown01Icon,
  'arrow-down-a-z': SortByDown01Icon,
  'bell-ring': Notification03Icon,
  'book-open': BookOpen01Icon,
  'calendar-clock': Calendar03Icon,
  'check': Tick02Icon,
  'chevron-down': ArrowDown01Icon,
  'chevron-up': ArrowUp01Icon,
  'chevrons-up-down': ArrowDataTransferVerticalIcon,
  'circle': CircleIcon,
  'circle-dot': RecordIcon,
  'circle-stop': StopCircleIcon,
  'clipboard-check': ClipboardCheckIcon,
  'clipboard-copy': ClipboardCopyIcon,
  'clock': Clock01Icon,
  'columns-2': LayoutTwoColumnIcon,
  'copy': Copy01Icon,
  'credit-card': CreditCardIcon,
  'crown': Crown02Icon,
  'door-open': DoorIcon,
  'ellipsis': MoreHorizontalIcon,
  'ellipsis-vertical': MoreVerticalIcon,
  'eraser': EraserIcon,
  'fast-forward': ForwardIcon,
  'filter': FilterIcon,
  'hand': HandIcon,
  'info': InformationCircleIcon,
  'laugh': LaughingIcon,
  'layers': Layers01Icon,
  'layout-template': LayoutIcon,
  'list-plus': ListSettingIcon,
  'lock': LockIcon,
  'log-in': LoginSquare01Icon,
  'log-out': LogoutSquare01Icon,
  'menu': Menu01Icon,
  'message-square': Message01Icon,
  'message-square-dashed': MessageQuestionIcon,
  'message-square-dot': MessageNotification01Icon,
  'message-square-off': MessageCancel01Icon,
  'mic': Mic01Icon,
  'mic-off': MicOff01Icon,
  'minimize-2': Minimize01Icon,
  'moon': Moon02Icon,
  'palette': PaintBoardIcon,
  'panel-right': SidebarRight01Icon,
  'panel-right-open': SidebarRight01Icon,
  'party-popper': PartyIcon,
  'pencil': PencilEdit02Icon,
  'pin': PinIcon,
  'pin-off': PinOffIcon,
  'play': PlayIcon,
  'plus': PlusSignIcon,
  'presentation': PresentationBarChart01Icon,
  'radio-tower': WirelessCloudAccessIcon,
  'reply': ArrowTurnBackwardIcon,
  'rewind': BackwardIcon,
  'rotate-ccw': RefreshIcon,
  'rows-2': LayoutTwoRowIcon,
  'search': Search01Icon,
  'send': SentIcon,
  'settings': Settings02Icon,
  'settings-2': Settings01Icon,
  'shield-check': ShieldUserIcon,
  'signal': SignalFull02Icon,
  'signal-low': SignalLow02Icon,
  'signal-medium': SignalMedium02Icon,
  'sliders-horizontal': SlidersHorizontalIcon,
  'smile': SmileIcon,
  'smile-plus': AddIcon,
  'square': SquareIcon,
  'square-plus': PlusSignSquareIcon,
  'sun': Sun03Icon,
  'sun-moon': Sun02Icon,
  'thumbs-down': ThumbsDownIcon,
  'thumbs-up': ThumbsUpIcon,
  'trash-2': Delete02Icon,
  'unlock': SquareUnlock02Icon,
  'user': UserIcon,
  'user-minus': UserMinus01Icon,
  'user-plus': UserAdd01Icon,
  'user-x': UserRemove01Icon,
  'users': UserMultipleIcon,
  'video': Video01Icon,
  'video-off': VideoOffIcon,
  'volume-1': VolumeLowIcon,
  'volume-2': VolumeHighIcon,
  'x': Cancel01Icon,
}

/** Every legacy Lucide name this registry knows how to render. */
export function lucideIconNames(): string[] {
  return Object.keys(lucideMap)
}

/** Resolve an `'i-lucide-x'` / `'lucide-x'` / `'x'` name to HugeIcons data. */
export function lucideIconData(name?: string): any | undefined {
  if (!name) return undefined
  return lucideMap[name.replace(/^i-/, '').replace(/^lucide-/, '')]
}

/** Same as `lucideIconData` but already wrapped for Nuxt UI `icon` props. */
export function lucideIcon(name?: string, size = 16): Component | undefined {
  const data = lucideIconData(name)
  return data ? hugeIcon(data, size) : undefined
}

/**
 * Resolve any icon reference used anywhere in the app: a legacy PrimeIcons
 * name, a legacy Lucide name, already-wrapped component, or raw HugeIcons
 * data. Returns `undefined` when nothing matches so callers can fall back.
 */
export function anyIcon(icon?: unknown, size = 16): Component | undefined {
  if (!icon) return undefined
  if (typeof icon !== 'string') {
    // Already a component, or raw HugeIcons data.
    return typeof icon === 'function' ? (icon as Component) : hugeIcon(icon, size)
  }
  return lucideIcon(icon, size) ?? piIcon(icon, size)
}
