/**
 * socle-ui — seul point d'entrée public du design system Socle.
 *
 * Les composants, patterns et gabarits sont exportés ici, et uniquement ici,
 * au fur et à mesure qu'ils sont spécifiés (mode `define`) puis codés.
 * Styles : importer `socle-ui/styles.css` une fois dans l'app.
 */
export const SOCLE_VERSION = "1.62.0";
export { SocleProvider, useSocle } from "./provider/SocleProvider";
export { frenchMessages } from "./i18n/messages";
export { THEME_TOKENS } from "./provider/theme";
export { ICON_NAMES } from "./icons";
export { Tooltip } from "./components/Tooltip/Tooltip";
export { Button } from "./components/Button/Button";
export { IconButton } from "./components/IconButton/IconButton";
export { Modal } from "./components/Modal/Modal";
export { useConfirm } from "./components/Modal/useConfirm";
export { DropdownMenu, useContextMenu } from "./components/DropdownMenu/DropdownMenu";
export { Tabs, TabPanel, useTabPanelProps } from "./components/Tabs/Tabs";
export { Sidebar, workspaceInitial } from "./patterns/Sidebar/Sidebar"; // workspaceInitial : déprécié en 1.1.0 (D-369)
export { AppShell } from "./patterns/AppShell/AppShell";
export { Drawer, PropertyRow } from "./patterns/Drawer/Drawer";
export { Table } from "./components/Table/Table";
export { DataGrid } from "./components/DataGrid/DataGrid";
export { List } from "./components/List/List";
export { SearchInput } from "./components/SearchInput/SearchInput";
export { Badge, BadgeDot } from "./components/Badge/Badge";
export { Avatar } from "./components/Avatar/Avatar";
export { ProgressBar } from "./components/ProgressBar/ProgressBar";
export { Skeleton, SkeletonGroup } from "./components/Skeleton/Skeleton";
export { EmptyState } from "./components/EmptyState/EmptyState";
export { Link } from "./components/Link/Link";
export { Code } from "./components/Code/Code";
export { Highlight } from "./components/Highlight/Highlight";
export { CommandPalette } from "./components/CommandPalette/CommandPalette";
export { Separator } from "./components/Separator/Separator";
export { ActionBar, arrangeActions } from "./patterns/ActionBar/ActionBar";
export { createNotifications } from "./components/Toast/notifications";
export { useNotify, useNotifications } from "./provider/SocleProvider";
export { NotificationCenter } from "./patterns/NotificationCenter/NotificationCenter";
export { TextInput } from "./components/TextInput/TextInput";
export { TextArea } from "./components/TextArea/TextArea";
export { Select } from "./components/Select/Select";
export { Checkbox, CheckboxGroup } from "./components/Checkbox/Checkbox";
export { RadioButtonGroup } from "./components/RadioButtonGroup/RadioButtonGroup";
export { Toggle } from "./components/Toggle/Toggle";
export { Fieldset } from "./components/Fieldset/Fieldset";
export { ComboBox } from "./components/ComboBox/ComboBox";
export { FormattedValue, useFormatValue, valueSortKey, valueLayout } from "./components/FormattedValue/FormattedValue";
export { ListPage } from "./templates/ListPage/ListPage";
export { LoginPage } from "./templates/LoginPage/LoginPage";
export { FormPage } from "./templates/FormPage/FormPage";
export { useOpenForm } from "./templates/FormDialog/FormDialog";
export { SettingsPage } from "./templates/SettingsPage/SettingsPage";
export { formatShortcut, isUsableShortcut, matchesShortcut, shortcutFromEvent } from "./lib/shortcut";
export { Page, PageSection, PageGrid } from "./templates/Page/Page";
export { ChatPage } from "./templates/ChatPage/ChatPage";
export { DetailPage } from "./templates/DetailPage/DetailPage";
export { TreeView } from "./components/TreeView/TreeView";
export { Terminal } from "./components/Terminal/Terminal";
export { LogViewer } from "./components/LogViewer/LogViewer";
export { DiffView, DiffStat } from "./components/DiffView/DiffView";
export { DocumentViewer, ZOOM_STEPS } from "./components/DocumentViewer/DocumentViewer";
export { detectFormat } from "./components/DocumentViewer/documentSource";
export { HtmlContent } from "./components/HtmlContent/HtmlContent";
export { Accordion } from "./components/Accordion/Accordion";
export { InlineEdit } from "./components/InlineEdit/InlineEdit";
export { ProgressIndicator } from "./components/ProgressIndicator/ProgressIndicator";
export { Popover } from "./components/Popover/Popover";
export { DatePicker, DateRangePicker } from "./components/DatePicker/DatePicker";
export { Alert } from "./components/Alert/Alert";
export { ErrorBoundary, errorDetails } from "./components/ErrorBoundary/ErrorBoundary";
export { NumberField } from "./components/NumberField/NumberField";
/*
 * Anciens noms, dépréciés en 1.0.0 (D-336) : les composants portent les noms de
 * component.gallery. Ces alias gardent les apps existantes en état de marche pendant
 * une version. Ils seront retirés en 2.0.0. Un alias est le même objet que le
 * nouveau composant : ses parties (`DetailPanel.Section`, `Menu.Item`…) suivent.
 */
import { Accordion } from "./components/Accordion/Accordion";
import { Toggle } from "./components/Toggle/Toggle";
import { Separator } from "./components/Separator/Separator";
import { Modal } from "./components/Modal/Modal";
import { DropdownMenu } from "./components/DropdownMenu/DropdownMenu";
import { TextInput } from "./components/TextInput/TextInput";
import { SearchInput } from "./components/SearchInput/SearchInput";
import { ProgressIndicator } from "./components/ProgressIndicator/ProgressIndicator";
import { Badge, BadgeDot } from "./components/Badge/Badge";
import { Drawer } from "./patterns/Drawer/Drawer";
import { RadioButtonGroup } from "./components/RadioButtonGroup/RadioButtonGroup";
/** @deprecated Utiliser Accordion (1.0.0). */
export const Disclosure = Accordion;
/** @deprecated Utiliser Toggle (1.0.0). */
export const Switch = Toggle;
/** @deprecated Utiliser Separator (1.0.0). */
export const Divider = Separator;
/** @deprecated Utiliser Modal (1.0.0). */
export const Dialog = Modal;
/** @deprecated Utiliser DropdownMenu (1.0.0). */
export const Menu = DropdownMenu;
/** @deprecated Utiliser TextInput (1.0.0). */
export const TextField = TextInput;
/** @deprecated Utiliser SearchInput (1.0.0). */
export const SearchField = SearchInput;
/** @deprecated Utiliser ProgressIndicator (1.0.0). */
export const StepList = ProgressIndicator;
/** @deprecated Utiliser Badge (1.0.0). */
export const StatusBadge = Badge;
/** @deprecated Utiliser BadgeDot (1.0.0). */
export const StatusDot = BadgeDot;
/** @deprecated Utiliser Drawer (1.0.0). */
export const DetailPanel = Drawer;
/** @deprecated Utiliser RadioButtonGroup (1.0.0). */
export const RadioGroup = RadioButtonGroup;
/* Nouveaux composants P2 et P3 (FileUpload, SegmentedControl, Pagination, Spinner, Card). */
export { FileUpload } from "./components/FileUpload/FileUpload";
export { FileList } from "./components/FileUpload/FileList";
export { SegmentedControl } from "./components/SegmentedControl/SegmentedControl";
export { Pagination, pageEntries } from "./components/Pagination/Pagination";
export { Spinner } from "./components/Spinner/Spinner";
export { Card } from "./components/Card/Card";
export { Chart, Sparkline } from "./components/Chart/Chart";
/* Nouveaux composants P4 (SplitButton, Slider, ColorPicker ; D-365 à D-367). */
export { SplitButton } from "./components/SplitButton/SplitButton";
export { Slider } from "./components/Slider/Slider";
export { ColorPicker, defaultColors } from "./components/ColorPicker/ColorPicker";
/* Nouveaux composants P4 (Tag, CodeField ; D-362, D-363). */
export { Tag, TagGroup } from "./components/Tag/Tag";
export { CodeField } from "./components/CodeField/CodeField";
/* Jauge d'usage et lignes de limite (D-378). */
export { StatusTiles } from "./components/StatusTiles/StatusTiles";
export { UsageRing } from "./components/UsageRing/UsageRing";
export { UsageMeter } from "./components/UsageRing/UsageMeter";
/* Zone de saisie du chat (D-371 à D-374). */
export { ChatComposer, isLongPaste, clipboardImages } from "./components/ChatComposer/ChatComposer";
export { ChatOptions, ChatOptionButton } from "./components/ChatComposer/ChatOptions";
export { MentionInput, MentionText } from "./components/MentionInput/MentionInput";
export { trimMentionReferences } from "./components/MentionInput/mentions";
export { MessageQueue } from "./components/MessageQueue/MessageQueue";
export { DragHandle } from "./components/DragHandle/DragHandle";
export { AttachmentChip, AttachmentList } from "./components/AttachmentChip/AttachmentChip";
export { ImageThumbnail, ImageGallery } from "./components/ImageThumbnail/ImageThumbnail";
/* Relevé de conversation, travail de l'agent, question de l'agent (D-375 à D-377). */
export { ChatTranscript } from "./components/ChatTranscript/ChatTranscript";
export { ChatMessage } from "./components/ChatTranscript/ChatMessage";
export { MessageActions } from "./components/ChatTranscript/MessageActions";
export { AgentActivity, ActivityGroup } from "./components/AgentActivity/AgentActivity";
export { AgentMessage } from "./components/AgentActivity/AgentMessage";
export { AgentReport, AgentReportBatch } from "./components/AgentActivity/AgentReport";
export { WorkStatus } from "./components/AgentActivity/WorkStatus";
export { WorkSummary } from "./components/AgentActivity/WorkSummary";
export { BackgroundTasks } from "./components/BackgroundTasks/BackgroundTasks";
export { ChoicePrompt } from "./components/ChoicePrompt/ChoicePrompt";
/* Sources citées (D-411) */
export { SourceList } from "./components/SourceList/SourceList";
