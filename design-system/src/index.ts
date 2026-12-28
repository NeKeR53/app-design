/**
 * socle-ui — seul point d'entrée public du design system Socle.
 *
 * Les composants, patterns et gabarits sont exportés ici, et uniquement ici,
 * au fur et à mesure qu'ils sont spécifiés (mode `define`) puis codés.
 * Styles : importer `socle-ui/styles.css` une fois dans l'app.
 */
export const SOCLE_VERSION = "9.25.0";

export { SocleProvider, useSocle } from "./provider/SocleProvider";
export { frenchMessages } from "./i18n/messages";
export type { SocleMessages, SocleThemePresetNames } from "./i18n/messages";
export type { SocleProviderProps, Platform, Density, ColorMode, ColorScheme, WindowControls } from "./provider/SocleProvider";
export { THEME_TOKENS, themeContrastIssues } from "./provider/theme";
/* Taille du texte (D-632), thèmes prêts (D-633), thèmes de l'utilisateur (D-634), éditeur (D-635), langues (D-636). */
export { TEXT_SCALE, clampTextScale, accentContrasts } from "./provider/SocleProvider";
export { SOCLE_THEMES, findSocleTheme, themeDisplayName } from "./themes";
export { parseTheme, serializeTheme, accentIssues, isSafeColor, isSafeFontStack, THEME_FORMAT } from "./provider/themeIO";
export { ThemeEditor, isThemeSavable, themeEditorIssues, themePreviewVariables, THEME_FONT_STACKS } from "./patterns/ThemeEditor/ThemeEditor";
export type { ThemeEditorProps } from "./patterns/ThemeEditor/ThemeEditor";
export { SOCLE_LOCALES, socleMessages, isSocleLocale } from "./i18n/locales";
export type { SocleLocale } from "./i18n/locales";
export { englishMessages } from "./i18n/locales/en";
export { spanishMessages } from "./i18n/locales/es";
export { italianMessages } from "./i18n/locales/it";
export { germanMessages } from "./i18n/locales/de";
export type { SocleTheme, ThemeToken, ThemeMode, ThemeIcons } from "./provider/theme";
export { ICON_NAMES } from "./icons";
export type { IconName } from "./icons";

export { Tooltip } from "./components/Tooltip/Tooltip";
export type { TooltipProps } from "./components/Tooltip/Tooltip";
export { Button } from "./components/Button/Button";
export type { ButtonProps, ButtonVariant, ButtonSize } from "./components/Button/Button";
export { IconButton } from "./components/IconButton/IconButton";
export type { IconButtonProps } from "./components/IconButton/IconButton";
export { Modal } from "./components/Modal/Modal";
export type { ModalProps, ModalSize } from "./components/Modal/Modal";
export { useConfirm } from "./components/Modal/useConfirm";
export type { ConfirmOptions, ConfirmFunction } from "./components/Modal/useConfirm";
export type { ReturnFocusTarget } from "./components/Modal/focusFallback";
export { DropdownMenu, useContextMenu } from "./components/DropdownMenu/DropdownMenu";
export type { DropdownMenuProps, DropdownMenuItemProps, DropdownMenuSectionProps, DropdownMenuSubmenuProps, MenuPoint, ContextMenuState, ContextMenuTargetProps } from "./components/DropdownMenu/DropdownMenu";
export { Tabs, TabPanel, useTabPanelProps } from "./components/Tabs/Tabs";
export type { TabsProps, TabItem, TabPanelProps } from "./components/Tabs/Tabs";
export { Sidebar, workspaceInitial } from "./patterns/Sidebar/Sidebar"; // workspaceInitial : déprécié en 1.1.0 (D-369)
export type { SidebarProps, SidebarItemProps, SidebarTreeItemProps, SidebarSectionProps, SidebarAccountProps, SidebarAction, SidebarWorkspaceProps, SidebarWorkspaceEntry } from "./patterns/Sidebar/Sidebar";
export type { SidebarMarkProps } from "./patterns/Sidebar/SidebarMark";
export type { SidebarSearch } from "./patterns/Sidebar/SidebarSearch";
export { AppShell } from "./patterns/AppShell/AppShell";
export type { AppShellProps, TabbarEntry } from "./patterns/AppShell/AppShell";
export type { PageBarProps, PageSettings } from "./patterns/AppShell/PageBar";
export { TopBarActionsProvider } from "./patterns/AppShell/TopBarActions";
export type { TopBarActionsListener, TopBarActionsOptions, TopBarActionsProviderProps } from "./patterns/AppShell/TopBarActions";
export { Workspace, useWorkspace } from "./patterns/Workspace/Workspace";
export type { WorkspaceProps, WorkspaceZoneProps, WorkspacePlacement, WorkspaceControls } from "./patterns/Workspace/Workspace";
export { Drawer, PropertyRow } from "./patterns/Drawer/Drawer";
export type { DrawerProps, DrawerSectionProps, PropertyRowProps, PropertyAction } from "./patterns/Drawer/Drawer";
export type { DrawerComposedProps, DrawerDeclarativeProps, DetailHeader, DetailSection, DetailField, SectionSummary, SectionIndicator, DrawerForm } from "./patterns/Drawer/Drawer";
export { ActivityPanel } from "./patterns/ActivityPanel/ActivityPanel";
export type { ActivityPanelProps, UpcomingRun } from "./patterns/ActivityPanel/ActivityPanel";
export { ProfilePanel } from "./patterns/ProfilePanel/ProfilePanel";
export type { ProfilePanelProps, ProfileAction, ProfileGauge, ProfileSectionProps, ProfileHoursProps, ProfileHour, ProfileTagsProps, ProfileTag, ProfileRulesProps } from "./patterns/ProfilePanel/ProfilePanel";
export { Table } from "./components/Table/Table";
export type { TableProps, TableColumn, TableRowAction, TableRowNotice, TableRowNoticeAction, TableCellMenu, TableCellSwitch, TableCellAction, TableCellIconAction, TableCellTone } from "./components/Table/Table";
export { DataGrid } from "./components/DataGrid/DataGrid";
export type { DataGridProps, DataGridColumn, DataGridRow, DataGridChange, DataGridRange, DataGridValue, DataGridOption } from "./components/DataGrid/DataGrid";
export { List } from "./components/List/List";
export type { ListProps, ListItemData, ListItemToggle, ListItemAction, ListGroup } from "./components/List/List";
export { SearchInput } from "./components/SearchInput/SearchInput";
export type { SearchInputProps, SearchCriteria, SearchSuggestion, SearchTag } from "./components/SearchInput/SearchInput";
export { Badge, BadgeDot } from "./components/Badge/Badge";
export type { BadgeProps, BadgeDotProps, StatusTone } from "./components/Badge/Badge";
export type { Hue } from "./lib/hue";
export { HUES, hueOf } from "./lib/hue";
export { Avatar } from "./components/Avatar/Avatar";
export type { AvatarProps } from "./components/Avatar/Avatar";
export { ProgressBar } from "./components/ProgressBar/ProgressBar";
export type { ProgressBarProps } from "./components/ProgressBar/ProgressBar";
export { Skeleton, SkeletonGroup } from "./components/Skeleton/Skeleton";
export type { SkeletonProps, SkeletonGroupProps } from "./components/Skeleton/Skeleton";
export { EmptyState } from "./components/EmptyState/EmptyState";
export type { EmptyStateProps, EmptyStateSuggestion } from "./components/EmptyState/EmptyState";
export { Link } from "./components/Link/Link";
export type { LinkProps } from "./components/Link/Link";
export { Code } from "./components/Code/Code";
export { Highlight } from "./components/Highlight/Highlight";
export { CommandPalette } from "./components/CommandPalette/CommandPalette";
export type { CommandPaletteProps, CommandGroup, CommandItem } from "./components/CommandPalette/CommandPalette";
export type { HighlightProps } from "./components/Highlight/Highlight";
export type { CodeProps } from "./components/Code/Code";
export { Separator } from "./components/Separator/Separator";
export type { SeparatorProps } from "./components/Separator/Separator";
export { ActionBar, arrangeActions } from "./patterns/ActionBar/ActionBar";
export type { Action, ActionZone, ActionBarProps, ArrangedActions, ActionFit } from "./patterns/ActionBar/ActionBar";
export { createNotifications } from "./components/Toast/notifications";
export type { Notifications, NotificationsOptions, NotifyOptions, NotificationRecord, NotificationTone, NotificationAction } from "./components/Toast/notifications";
export { useNotify, useNotifications } from "./provider/SocleProvider";
export { NotificationCenter } from "./patterns/NotificationCenter/NotificationCenter";
export { TextInput } from "./components/TextInput/TextInput";
export type { TextInputProps } from "./components/TextInput/TextInput";
export { TextArea } from "./components/TextArea/TextArea";
export type { TextAreaProps } from "./components/TextArea/TextArea";
export type { TextMentions } from "./components/Field/textMentions";
export { Select } from "./components/Select/Select";
export type { SelectProps, SelectOption, SelectSection } from "./components/Select/Select";
export type { FieldWidth } from "./components/Field/Field";
export { Checkbox, CheckboxGroup } from "./components/Checkbox/Checkbox";
export type { CheckboxProps, CheckboxGroupProps } from "./components/Checkbox/Checkbox";
export { RadioButtonGroup } from "./components/RadioButtonGroup/RadioButtonGroup";
export type { RadioButtonGroupProps, RadioOptionProps } from "./components/RadioButtonGroup/RadioButtonGroup";
export { Toggle } from "./components/Toggle/Toggle";
export type { ToggleProps } from "./components/Toggle/Toggle";
export { Fieldset } from "./components/Fieldset/Fieldset";
export type { FieldsetProps } from "./components/Fieldset/Fieldset";
export { ComboBox } from "./components/ComboBox/ComboBox";
export type { ComboBoxProps, ComboBoxSingleProps, ComboBoxMultipleProps, ComboBoxItem, ComboBoxCreateAction } from "./components/ComboBox/ComboBox";
export { FormattedValue, useFormatValue, valueSortKey, valueLayout } from "./components/FormattedValue/FormattedValue";
export type { FormattedValueProps, ValueFormat, ValueType, StatusMap } from "./components/FormattedValue/FormattedValue";
export { ListPage } from "./templates/ListPage/ListPage";
export type { ListPageProps, ListPageColumn, ListPageFilter, ListPageSort, ListPageState, ListPageStates } from "./templates/ListPage/ListPage";
export { LoginPage } from "./templates/LoginPage/LoginPage";
export type { LoginPageProps, LoginValues, LoginProvider, LoginResult } from "./templates/LoginPage/LoginPage";
export { FormPage } from "./templates/FormPage/FormPage";
export type { FormPageProps, FormSection } from "./templates/FormPage/FormPage";
export type { FormStep } from "./templates/FormPage/FormPage";
export { useOpenForm } from "./templates/FormDialog/FormDialog";
export type { OpenFormOptions, OpenFormFunction } from "./templates/FormDialog/FormDialog";
export type {
  FormField,
  FormInputField,
  FieldsetFormField,
  TextFormField,
  NumberFormField,
  TextAreaFormField,
  SelectFormField,
  ComboBoxFormField,
  RadioFormField,
  CheckboxFormField,
  CheckboxGroupFormField,
  FormChoice,
  FormCheck,
  FormValue,
  FormValues,
  FormSubmit,
  FormSubmitResult,
} from "./lib/form";
export { SettingsPage } from "./templates/SettingsPage/SettingsPage";
export { WindowFrame } from "./templates/WindowFrame/WindowFrame";
export type { WindowFrameProps } from "./templates/WindowFrame/WindowFrame";
export { PreviewOverlay } from "./templates/PreviewOverlay/PreviewOverlay";
export type { PreviewOverlayProps, PreviewOverlayField, PreviewOverlayImage, PreviewSheet, PreviewSheetsProps, SheetDocumentSource, SheetEarlier, SheetExtra, SheetFile, SheetFileView, SheetGesture, SheetMediaSource, SheetMessage, SheetNarration, SheetPerson, SheetAsk } from "./templates/PreviewOverlay/PreviewOverlay";
export type {
  SettingsPageProps,
  SettingsGroup,
  SettingsCategory,
  SettingsSection,
  Setting,
  SwitchSetting,
  SelectSetting,
  TextSetting,
  ActionSetting,
  ItemSetting,
  InfoSetting,
  ChoiceSetting, LevelSetting,
  SliderSetting,
  ChecksSetting,
  KeyboardSetting, PlaceSetting, SettingLevels, SettingPlaceDetail,
  SettingChoiceOption,
  SelectsSetting,
  SettingSelectPart,
  SettingMenuOption,
  SettingMenuSection,
  SettingTag,
  ShortcutSetting,
  StepSetting,
  SettingStepState,
  SettingsTab,
  SettingsSearchEntry,
  SettingsMainSwitch,
  SettingsSubPage,
} from "./templates/SettingsPage/SettingsPage";
export { formatShortcut, isUsableShortcut, matchesShortcut, shortcutFromEvent } from "./lib/shortcut";
export type { KeyNames, ShortcutKeys } from "./lib/shortcut";
export { Page, PageSection, PageGrid } from "./templates/Page/Page";
export type { PageProps, PageSectionProps, PageGridProps, PageGridColumns, PageEmpty, PageWidth } from "./templates/Page/Page";
export { ChatDock } from "./components/ChatDock/ChatDock";
export type { ChatDockProps } from "./components/ChatDock/ChatDock";
export { WorkSquares } from "./components/WorkSquares/WorkSquares";
export type { WorkSquaresProps, WorkMove } from "./components/WorkSquares/WorkSquares";
export { ActivityVisual } from "./components/AgentActivity/ActivityVisual";
export type { ActivityVisualProps, ActivityChange, ActivityFinding } from "./components/AgentActivity/ActivityVisual";
export { ChatPage } from "./templates/ChatPage/ChatPage";
export type { ChatPageProps } from "./templates/ChatPage/ChatPage";
export { DetailPage } from "./templates/DetailPage/DetailPage";
export type { DetailPageProps, DetailPageBack } from "./templates/DetailPage/DetailPage";
export { TreeView } from "./components/TreeView/TreeView";
export type { TreeViewProps, TreeNode, TreeMoveTarget } from "./components/TreeView/TreeView";
export { Terminal } from "./components/Terminal/Terminal";
export type { TerminalProps, TerminalHandle, TerminalConnection, TerminalState } from "./components/Terminal/Terminal";
export type { TerminalEngine, TerminalEngineSource } from "./components/Terminal/terminalEngine";
export { LogViewer } from "./components/LogViewer/LogViewer";
export type { LogViewerProps, LogViewerHandle, LogViewerSource, LogViewerView, LogLevelFilter, LogLine, LogLevel } from "./components/LogViewer/LogViewer";
export { DiffView, DiffStat } from "./components/DiffView/DiffView";
export type { DiffViewProps, DiffViewMode, DiffStatProps } from "./components/DiffView/DiffView";
export { DocumentViewer, ZOOM_STEPS } from "./components/DocumentViewer/DocumentViewer";
export type { DocumentViewerProps } from "./components/DocumentViewer/DocumentViewer";
export { detectFormat } from "./components/DocumentViewer/documentSource";
export type { DocumentData, DocumentFormat } from "./components/DocumentViewer/documentSource";
export type { PdfEngine, PdfDocumentHandle, PdfPageHandle } from "./components/DocumentViewer/pdf";
export type { OfficeDocument, OfficeEngine, SheetCell, SheetData } from "./components/DocumentViewer/office";
export { HtmlContent } from "./components/HtmlContent/HtmlContent";
export type { HtmlContentProps } from "./components/HtmlContent/HtmlContent";
export { Accordion } from "./components/Accordion/Accordion";
export type { AccordionProps } from "./components/Accordion/Accordion";
export { InlineEdit } from "./components/InlineEdit/InlineEdit";
export type { InlineEditEditor, InlineEditProps } from "./components/InlineEdit/InlineEdit";
export { ProgressIndicator } from "./components/ProgressIndicator/ProgressIndicator";
export type { ProgressIndicatorProps, StepItem, StepStatus } from "./components/ProgressIndicator/ProgressIndicator";
export { Popover } from "./components/Popover/Popover";
export type { PopoverProps, PopoverWidth, PopoverPlacement, PopoverOpening } from "./components/Popover/Popover";
export { DatePicker, DateRangePicker } from "./components/DatePicker/DatePicker";
export type { DatePickerProps, DateRangePickerProps, DatePreset, DateRange, DateGranularity, IsoDate } from "./components/DatePicker/DatePicker";
export { Alert } from "./components/Alert/Alert";
export { ErrorBoundary, errorDetails } from "./components/ErrorBoundary/ErrorBoundary";
export type { ErrorBoundaryProps } from "./components/ErrorBoundary/ErrorBoundary";
export type { AlertProps, AlertTone, AlertAction } from "./components/Alert/Alert";
export { NumberField } from "./components/NumberField/NumberField";
export type { NumberFieldProps } from "./components/NumberField/NumberField";

/*
 * Anciens noms, dépréciés en 1.0.0 (D-336) : les composants portent les noms de
 * component.gallery. Ces alias gardent les apps existantes en état de marche pendant
 * une version. Ils seront retirés en 2.0.0. Un alias est le même objet que le
 * nouveau composant : ses parties (`DetailPanel.Section`, `Menu.Item`…) suivent.
 */
import { Accordion } from "./components/Accordion/Accordion";
import type { AccordionProps } from "./components/Accordion/Accordion";
import { Toggle } from "./components/Toggle/Toggle";
import type { ToggleProps } from "./components/Toggle/Toggle";
import { Separator } from "./components/Separator/Separator";
import type { SeparatorProps } from "./components/Separator/Separator";
import { Modal } from "./components/Modal/Modal";
import type { ModalProps, ModalSize } from "./components/Modal/Modal";
import { DropdownMenu } from "./components/DropdownMenu/DropdownMenu";
import type { DropdownMenuProps, DropdownMenuItemProps, DropdownMenuSectionProps, DropdownMenuSubmenuProps } from "./components/DropdownMenu/DropdownMenu";
import { TextInput } from "./components/TextInput/TextInput";
import type { TextInputProps } from "./components/TextInput/TextInput";
import { SearchInput } from "./components/SearchInput/SearchInput";
import type { SearchInputProps } from "./components/SearchInput/SearchInput";
import { ProgressIndicator } from "./components/ProgressIndicator/ProgressIndicator";
import type { ProgressIndicatorProps } from "./components/ProgressIndicator/ProgressIndicator";
import { Badge, BadgeDot } from "./components/Badge/Badge";
import type { BadgeProps, BadgeDotProps } from "./components/Badge/Badge";
import { Drawer } from "./patterns/Drawer/Drawer";
import type { DrawerProps, DrawerSectionProps, DrawerComposedProps, DrawerDeclarativeProps } from "./patterns/Drawer/Drawer";
import { RadioButtonGroup } from "./components/RadioButtonGroup/RadioButtonGroup";
import type { RadioButtonGroupProps } from "./components/RadioButtonGroup/RadioButtonGroup";

/** @deprecated Utiliser Accordion (1.0.0). */
export const Disclosure = Accordion;
/** @deprecated Utiliser AccordionProps (1.0.0). */
export type DisclosureProps = AccordionProps;
/** @deprecated Utiliser Toggle (1.0.0). */
export const Switch = Toggle;
/** @deprecated Utiliser ToggleProps (1.0.0). */
export type SwitchProps = ToggleProps;
/** @deprecated Utiliser Separator (1.0.0). */
export const Divider = Separator;
/** @deprecated Utiliser SeparatorProps (1.0.0). */
export type DividerProps = SeparatorProps;
/** @deprecated Utiliser Modal (1.0.0). */
export const Dialog = Modal;
/** @deprecated Utiliser ModalProps (1.0.0). */
export type DialogProps = ModalProps;
/** @deprecated Utiliser ModalSize (1.0.0). */
export type DialogSize = ModalSize;
/** @deprecated Utiliser DropdownMenu (1.0.0). */
export const Menu = DropdownMenu;
/** @deprecated Utiliser DropdownMenuProps (1.0.0). */
export type MenuProps = DropdownMenuProps;
/** @deprecated Utiliser DropdownMenuItemProps (1.0.0). */
export type MenuItemProps = DropdownMenuItemProps;
/** @deprecated Utiliser DropdownMenuSectionProps (1.0.0). */
export type MenuSectionProps = DropdownMenuSectionProps;
/** @deprecated Utiliser DropdownMenuSubmenuProps (1.0.0). */
export type MenuSubmenuProps = DropdownMenuSubmenuProps;
/** @deprecated Utiliser TextInput (1.0.0). */
export const TextField = TextInput;
/** @deprecated Utiliser TextInputProps (1.0.0). */
export type TextFieldProps = TextInputProps;
/** @deprecated Utiliser SearchInput (1.0.0). */
export const SearchField = SearchInput;
/** @deprecated Utiliser SearchInputProps (1.0.0). */
export type SearchFieldProps = SearchInputProps;
/** @deprecated Utiliser ProgressIndicator (1.0.0). */
export const StepList = ProgressIndicator;
/** @deprecated Utiliser ProgressIndicatorProps (1.0.0). */
export type StepListProps = ProgressIndicatorProps;
/** @deprecated Utiliser Badge (1.0.0). */
export const StatusBadge = Badge;
/** @deprecated Utiliser BadgeProps (1.0.0). */
export type StatusBadgeProps = BadgeProps;
/** @deprecated Utiliser BadgeDot (1.0.0). */
export const StatusDot = BadgeDot;
/** @deprecated Utiliser BadgeDotProps (1.0.0). */
export type StatusDotProps = BadgeDotProps;
/** @deprecated Utiliser Drawer (1.0.0). */
export const DetailPanel = Drawer;
/** @deprecated Utiliser DrawerProps (1.0.0). */
export type DetailPanelProps = DrawerProps;
/** @deprecated Utiliser DrawerSectionProps (1.0.0). */
export type DetailPanelSectionProps = DrawerSectionProps;
/** @deprecated Utiliser DrawerComposedProps (1.0.0). */
export type DetailPanelComposedProps = DrawerComposedProps;
/** @deprecated Utiliser DrawerDeclarativeProps (1.0.0). */
export type DetailPanelDeclarativeProps = DrawerDeclarativeProps;
/** @deprecated Utiliser RadioButtonGroup (1.0.0). */
export const RadioGroup = RadioButtonGroup;
/** @deprecated Utiliser RadioButtonGroupProps (1.0.0). */
export type RadioGroupProps = RadioButtonGroupProps;
/* Tri à trois états, portée de la sélection (D-345, D-347). */
export type { TableSortProps, TableBaseProps } from "./components/Table/Table";
export type { ListPageSelection, ListPageThumbnail } from "./templates/ListPage/ListPage";
/* Nouveaux composants P2 et P3 (FileUpload, SegmentedControl, Pagination, Spinner, Card). */
export { FileUpload } from "./components/FileUpload/FileUpload";
export type { FileUploadProps } from "./components/FileUpload/FileUpload";
export { FileList } from "./components/FileUpload/FileList";
export type { FileListProps, FileItem, FileStatus } from "./components/FileUpload/FileList";
export { SegmentedControl } from "./components/SegmentedControl/SegmentedControl";
export type { SegmentedControlProps, SegmentedOption, SegmentedSingleProps, SegmentedMultipleProps } from "./components/SegmentedControl/SegmentedControl";
export { Pagination, pageEntries } from "./components/Pagination/Pagination";
export type { PaginationProps, PageEntry } from "./components/Pagination/Pagination";
export { Spinner } from "./components/Spinner/Spinner";
export type { SpinnerProps, SpinnerSize } from "./components/Spinner/Spinner";
export { Card } from "./components/Card/Card";
export type { CardProps, CardDefaultProps, CardMetricProps, CardDelta, CardDeltaTone, CardHeadingLevel } from "./components/Card/Card";
export { Chart, Sparkline } from "./components/Chart/Chart";
export type { ChartProps, ChartSeries, ChartFigure, ChartType, ChartSize, SparklineProps } from "./components/Chart/Chart";
/* Nouveaux composants P4 (SplitButton, Slider, ColorPicker ; D-365 à D-367). */
export { SplitButton } from "./components/SplitButton/SplitButton";
export type { SplitButtonProps, SplitButtonItem, SplitButtonVariant } from "./components/SplitButton/SplitButton";
export { Slider } from "./components/Slider/Slider";
export type { SliderProps, SliderValue } from "./components/Slider/Slider";
export { ColorPicker, defaultColors } from "./components/ColorPicker/ColorPicker";
export type { ColorPickerProps, ColorOption } from "./components/ColorPicker/ColorPicker";
/* Nouveaux composants P4 (Tag, CodeField ; D-362, D-363). */
export { Tag, TagGroup } from "./components/Tag/Tag";
export type { TagProps, TagGroupProps } from "./components/Tag/Tag";
export { CodeField } from "./components/CodeField/CodeField";
export type { CodeFieldProps } from "./components/CodeField/CodeField";
/* Jauge d'usage et lignes de limite (D-378). */
export { EventTimeline } from "./components/EventTimeline/EventTimeline";
export type { EventTimelineProps, EventTimelineLane, EventTimelineEvent, EventTimelineTone } from "./components/EventTimeline/EventTimeline";
export { IconPicker, HuePicker } from "./components/IconPicker/IconPicker";
export type { IconPickerProps, IconPickerOption, HuePickerProps } from "./components/IconPicker/IconPicker";
export { BarList } from "./components/BarList/BarList";
export type { BarListProps, BarListItem } from "./components/BarList/BarList";
export { Breakdown } from "./components/Breakdown/Breakdown";
export type { BreakdownProps, BreakdownItem } from "./components/Breakdown/Breakdown";
export { DateScale } from "./components/DateScale/DateScale";
export type { DateScaleProps } from "./components/DateScale/DateScale";
export { DecisionList } from "./components/DecisionList/DecisionList";
export type { DecisionListProps, DecisionListItem } from "./components/DecisionList/DecisionList";
export type { TextAction } from "./lib/textAction";
export { StartPrompt } from "./components/StartPrompt/StartPrompt";
export type { StartPromptProps, StartPromptSuggestion } from "./components/StartPrompt/StartPrompt";
export { UnitGrid } from "./components/UnitGrid/UnitGrid";
export type { UnitGridProps } from "./components/UnitGrid/UnitGrid";
export { StateBar } from "./components/StateBar/StateBar";
export type { StateBarProps, StateBarItem } from "./components/StateBar/StateBar";
export { StatusTiles } from "./components/StatusTiles/StatusTiles";
export type { StatusTilesProps, StatusTile, StatusTileTone, StatusSegment } from "./components/StatusTiles/StatusTiles";
export { NodeDiagram } from "./components/NodeDiagram/NodeDiagram";
export type { NodeDiagramProps, DiagramNode, DiagramEdge, DiagramBoundary, DiagramPoint } from "./components/NodeDiagram/NodeDiagram";
export { UsageRing } from "./components/UsageRing/UsageRing";
export type { UsageRingProps, UsageRingAction } from "./components/UsageRing/UsageRing";
export { UsageMeter } from "./components/UsageRing/UsageMeter";
export type { UsageMeterProps } from "./components/UsageRing/UsageMeter";
export type { UsageTone } from "./components/UsageRing/usage";
/* Zone de saisie du chat (D-371 à D-374). */
export { ChatComposer, isLongPaste, clipboardImages } from "./components/ChatComposer/ChatComposer";
export type { ChatComposerProps, ChatComposerHandle, ChatComposerVoice, ChatAddMenuItem, ChatSubmitMode } from "./components/ChatComposer/ChatComposer";
export { ChatOptions, ChatOptionButton } from "./components/ChatComposer/ChatOptions";
export type { ChatOptionsProps, ChatOptionButtonProps } from "./components/ChatComposer/ChatOptions";
export { MentionInput, MentionText } from "./components/MentionInput/MentionInput";
export type { MentionInputProps, MentionInputHandle } from "./components/MentionInput/MentionInput";
export { trimMentionReferences } from "./components/MentionInput/mentions";
export type { MentionItem, MentionReference, MentionTrigger } from "./components/MentionInput/mentions";
export { MessageQueue } from "./components/MessageQueue/MessageQueue";
export type { MessageQueueProps, QueuedMessage } from "./components/MessageQueue/MessageQueue";
export { DragHandle } from "./components/DragHandle/DragHandle";
export type { DragHandleProps, DragDirection } from "./components/DragHandle/DragHandle";
export { AttachmentChip, AttachmentList } from "./components/AttachmentChip/AttachmentChip";
export type { AttachmentChipProps, AttachmentListProps, AttachmentKind, AttachmentStatus } from "./components/AttachmentChip/AttachmentChip";
export { ImageThumbnail, ImageGallery, ImageViewerScope } from "./components/ImageThumbnail/ImageThumbnail";
export type { ImageThumbnailProps, ImageGalleryProps, ImageViewerScopeProps, ImageGalleryItem, ImageGalleryGroup, ImageSource, ImageShape } from "./components/ImageThumbnail/ImageThumbnail";
/* Fichier produit, en vignette (D-782). */
export { FileThumbnail, FileThumbnailGrid } from "./components/FileThumbnail/FileThumbnail";
export type { FileThumbnailProps, FileThumbnailItem, FileThumbnailGridProps } from "./components/FileThumbnail/FileThumbnail";
export type { FileKind } from "./components/FileThumbnail/fileKind";
/* Relevé de conversation, travail de l'agent, question de l'agent (D-375 à D-377). */
export { ChatTranscript } from "./components/ChatTranscript/ChatTranscript";
export type { ChatTranscriptProps, TranscriptMark } from "./components/ChatTranscript/ChatTranscript";
export { ChatMessage } from "./components/ChatTranscript/ChatMessage";
export type { ChatMessageDelivery, ChatMessageProps, ChatMessageRole } from "./components/ChatTranscript/ChatMessage";
export type { ChatMessageContext } from "./components/ChatTranscript/MessageContextInfo";
export { MessageActions } from "./components/ChatTranscript/MessageActions";
export type { MessageActionsProps } from "./components/ChatTranscript/MessageActions";
export { AgentActivity, ActivityGroup } from "./components/AgentActivity/AgentActivity";
export type {
  AgentActivityProps,
  ActivityGroupProps,
  ActivityItem,
  ActivityKind,
  ActivityStatus,
  ActivityFact,
  ActivityExchange,
} from "./components/AgentActivity/AgentActivity";
export { AgentMessage } from "./components/AgentActivity/AgentMessage";
export type { AgentMessageProps, AgentMessageNature } from "./components/AgentActivity/AgentMessage";
export { AgentReport, AgentReportBatch } from "./components/AgentActivity/AgentReport";
export type {
  AgentReportProps,
  AgentReportBatchProps,
  AgentReportStatus,
  AgentReportQuestion,
  AgentReportCommit,
  AgentReportPullRequest,
} from "./components/AgentActivity/AgentReport";
export { WorkStatus } from "./components/AgentActivity/WorkStatus";
export type { WorkStatusProps, WorkPhase } from "./components/AgentActivity/WorkStatus";
export { WorkSummary } from "./components/AgentActivity/WorkSummary";
export type { WorkSummaryProps } from "./components/AgentActivity/WorkSummary";
export { BackgroundTasks } from "./components/BackgroundTasks/BackgroundTasks";
export type { BackgroundTask, BackgroundTaskKind, BackgroundTasksProps, FinishedBackgroundTask } from "./components/BackgroundTasks/BackgroundTasks";
export { ChoicePrompt } from "./components/ChoicePrompt/ChoicePrompt";
export type { ChoicePromptProps, ChoiceOption, ChoicePromptAnswer, ChoicePromptDetails } from "./components/ChoicePrompt/ChoicePrompt";
export { Companion, COMPANION_GESTURE_MS } from "./components/Companion/Companion";
export { Tuxedo } from "./components/Companion/Tuxedo";
export type { TuxedoProps } from "./components/Companion/Tuxedo";
export type { CompanionSheet } from "./components/Companion/sheets";
export type {
  CompanionCard,
  CompanionCardAnswer,
  CompanionCardTool,
  CompanionCheck,
  CompanionFile,
  CompanionLine,
  CompanionLink,
  CompanionStack,
  CompanionStep,
} from "./components/Companion/stack";
export type {
  CompanionAgent,
  CompanionAnswer,
  CompanionArea,
  CompanionItem,
  CompanionAgentsLayout,
  CompanionPlace,
  CompanionProps,
  CompanionRecording,
  CompanionState,
  CompanionTeam,
  CompanionMark,
  CompanionTool,
  CompanionUndo,
} from "./components/Companion/Companion";
export { FloatingPill, FloatingAnswer, FloatingAgents, FloatingDock, FloatingTasks, FloatingCard, FloatingWindow } from "./components/FloatingPill/FloatingPill";
export type {
  FloatingPillProps,
  FloatingAnswerProps,
  FloatingPillState,
  FloatingCardProps,
  FloatingCardItem,
  FloatingCardChoice,
  FloatingActivity,
  FloatingActivityKind,
  FloatingAgent,
  FloatingAgentsProps,
  FloatingDockProps,
  FloatingTask,
  FloatingTasksProps,
  FloatingWindowProps,
  FloatingFace,
  FloatingPillContent,
  FloatingAction,
  FloatingTarget,
  FloatingUndo,
} from "./components/FloatingPill/FloatingPill";
export { Mark } from "./components/Mark/Mark";
export type { MarkProps } from "./components/Mark/Mark";
export { PlanTracker, currentPlanStep } from "./components/PlanTracker/PlanTracker";
export type { PlanTrackerProps, PlanTrackerStep, PlanTrackerStatus } from "./components/PlanTracker/PlanTracker";

/* Sources citées (D-411) */
export { SourceList } from "./components/SourceList/SourceList";
export type { SourceListProps, SourceItem } from "./components/SourceList/SourceList";

/* Mise en page sans classe ni CSS de l'app (D-576, D-577) */
export { Stack } from "./components/Stack/Stack";
export type { StackProps, StackSpace } from "./components/Stack/Stack";
export { Text } from "./components/Text/Text";
export type { TextProps, TextTone } from "./components/Text/Text";
export { VisuallyHidden } from "./components/VisuallyHidden/VisuallyHidden";
export type { VisuallyHiddenProps } from "./components/VisuallyHidden/VisuallyHidden";
export { BulletList } from "./components/BulletList/BulletList";
export type { BulletListProps } from "./components/BulletList/BulletList";
export { DescriptionList } from "./components/DescriptionList/DescriptionList";
export type { DescriptionListProps } from "./components/DescriptionList/DescriptionList";

/* Zone tracée sur une capture (D-579) */
export { RegionPicker } from "./components/RegionPicker/RegionPicker";
export type { RegionPickerProps, RegionRect } from "./components/RegionPicker/RegionPicker";

/* Page servie dans une iframe, rendu hors de la vue (D-580) */
export { FrameView, FrameDocument } from "./components/FrameView/FrameView";
export type { FrameViewProps, FrameLayerProps, FrameDocumentProps } from "./components/FrameView/FrameView";
export { ArtifactPreview } from "./components/ArtifactPreview/ArtifactPreview";
export type { ArtifactPreviewProps, ArtifactAspect, ArtifactPaging } from "./components/ArtifactPreview/ArtifactPreview";
export { OffscreenStage } from "./components/OffscreenStage/OffscreenStage";
export type { OffscreenStageProps, OffscreenViewportProps } from "./components/OffscreenStage/OffscreenStage";

/* Écran d'accueil (D-581) */
export { OnboardingPage } from "./templates/OnboardingPage/OnboardingPage";
export type { OnboardingPageProps } from "./templates/OnboardingPage/OnboardingPage";

/* Lignes libres qu'on réordonne (D-585) */
export { SortableList } from "./components/SortableList/SortableList";
export type { SortableListProps } from "./components/SortableList/SortableList";
export { ScheduleGrid } from "./components/ScheduleGrid/ScheduleGrid";
export type { ScheduleGridProps, ScheduleBarProps, ScheduleMilestoneProps } from "./components/ScheduleGrid/ScheduleGrid";

/* Choix dessinés (D-829 à D-834). */
export { ChoiceTiles } from "./components/ChoiceTiles/ChoiceTiles";
export type { ChoiceTilesProps, ChoiceTile } from "./components/ChoiceTiles/ChoiceTiles";
export { ChoiceDrawing } from "./components/ChoiceTiles/ChoiceDrawing";
export type { ChoiceDrawingProps, ChoiceStop } from "./components/ChoiceTiles/ChoiceDrawing";
export { ThemePreview } from "./components/ThemePreview/ThemePreview";
export type { ThemePreviewProps } from "./components/ThemePreview/ThemePreview";
export { LevelScale } from "./components/LevelScale/LevelScale";
export type { LevelScaleProps, Level } from "./components/LevelScale/LevelScale";
export { MeetingTime, MeetingTranscript } from "./components/MeetingTranscript/MeetingTranscript";
export type {
  MeetingAction,
  MeetingPassage,
  MeetingPhase,
  MeetingSample,
  MeetingSpeaker,
  MeetingSummary,
  MeetingTimeProps,
  MeetingTranscriptProps,
  MeetingView,
} from "./components/MeetingTranscript/MeetingTranscript";
export type { SoundMeter, SoundMeterReading } from "./lib/soundMeter";
export { SoundWave } from "./components/SoundWave/SoundWave";
export type { SoundWaveProps } from "./components/SoundWave/SoundWave";
export { VoicePreview } from "./components/VoicePreview/VoicePreview";
export type { VoicePreviewProps } from "./components/VoicePreview/VoicePreview";
export { PauseScale } from "./components/PauseScale/PauseScale";
export type { PauseScaleProps, PauseRow, Pause } from "./components/PauseScale/PauseScale";
export { LinkChain } from "./components/LinkChain/LinkChain";
export type { LinkChainProps, ChainPoint } from "./components/LinkChain/LinkChain";
export { Keyboard } from "./components/Keyboard/Keyboard";
export type { KeyboardProps } from "./components/Keyboard/Keyboard";
export type { KeyboardLayout } from "./components/Keyboard/layouts";
export { KeyCaps } from "./components/Keyboard/KeyCaps";
export type { KeyCapsProps } from "./components/Keyboard/KeyCaps";
export { JobList } from "./components/JobList/JobList";
export type { JobListProps, Job, JobRun } from "./components/JobList/JobList";
export { RetentionBars } from "./components/RetentionBars/RetentionBars";
export type { RetentionBarsProps, RetentionStop } from "./components/RetentionBars/RetentionBars";
export { HistoryBars } from "./components/HistoryBars/HistoryBars";
export type { HistoryBarsProps, HistoryBar } from "./components/HistoryBars/HistoryBars";
export { CheckTiles } from "./components/CheckTiles/CheckTiles";
export type { CheckTilesProps, CheckTile } from "./components/CheckTiles/CheckTiles";
export { CopyCommand } from "./components/CopyCommand/CopyCommand";
export type { CopyCommandProps } from "./components/CopyCommand/CopyCommand";
export { ProgramList } from "./components/ProgramList/ProgramList";
export type { ProgramListProps, Program } from "./components/ProgramList/ProgramList";
export { ProgramCards } from "./components/ProgramCards/ProgramCards";
export type { ProgramCardsProps, ProgramCard } from "./components/ProgramCards/ProgramCards";
export { FolderCards } from "./components/FolderCards/FolderCards";
export type { FolderCardsProps, FolderCard } from "./components/FolderCards/FolderCards";
export { TileGrid } from "./components/TileGrid/TileGrid";
export type { TileGridProps, GridTile } from "./components/TileGrid/TileGrid";
export { AccessList } from "./components/AccessList/AccessList";
export type { AccessListProps, AccessOwner } from "./components/AccessList/AccessList";
export { AccessChips } from "./components/AccessList/AccessChips";
export type { AccessChipsProps, Access } from "./components/AccessList/AccessChips";
export type { Thing } from "./lib/thing";
export { KeyForm } from "./components/KeyForm/KeyForm";
export type { KeyFormProps } from "./components/KeyForm/KeyForm";
