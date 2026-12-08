// TypeScript type definitions for WebESPTool Frontend

// REMOVED: DeviceCategory replaced by AvailableDevices

// Repository Level
export interface Repository {
    name: string;
    url: string;
}

// Device Level
export interface Device {
    device: string; // ← Corresponds to legacy code
    displayName: string;
    category: 'esp' | 'uf2' | 'rp2040';
}

// Version Level
export interface Version {
    version: string;
    buildDate: string;
    notes?: string;
    latestTag?: string;
}

// Selection State (Single source of truth)
export interface SelectionState {
    repository: string | null;
    device: string | null; // pioTarget
    version: string | null; // only from versions[] list
    isValid: boolean; // true if all dependencies are met
}

export interface VersionsResponse {
    versions: string[];
    dates: {
        [version: string]: string;
    };
    latestTags: {
        [version: string]: string;
    };
    notes: {
        [version: string]: string;
    };
    src?: string; // Repository where firmware was found
}

export interface InfoBlockResponse {
    info: string;
    error?: string;
}

export interface FirmwareRequest {
    t: string; // device type
    v: string; // version
    u: UpdateMode; // update mode: 1=update, 2=install/wipe, 4=OTA, 5=ZIP
    p?: 'fw' | 'littlefs' | 'bleota' | 'bleota-s3'; // part
    e?: boolean; // ESP32 flag
    src?: string; // source repository
}

export interface FirmwareDownloadResponse {
    blob: Blob;
    filename: string;
}

export interface ManifestBuild {
    chipFamily: ChipFamily;
    parts: ManifestPart[];
}

export interface ManifestPart {
    path: string;
    offset: number;
}

export interface ManifestResponse {
    name: string;
    version: string;
    new_install_improv_wait_time: number;
    new_install_prompt_erase: boolean;
    builds: ManifestBuild[];
    pathfw: string;
    pathota: string;
}

// Source repository information
export enum RepositoryType {
    MESHTASTIC = 'meshtastic',
    MESHCORE = 'meshcore'
}

export interface SourceInfo {
    src: string;
    desc: string;
    type: RepositoryType;
    /** Latest version string from ver.info (optional — absent when unknown). */
    last_version?: string;
    /** Build date of `last_version` from ver.info (optional — absent when unknown). */
    date?: string;
}

export interface AvailableFirmwares {
    espdevices: string[];
    uf2devices: string[];
    rp2040devices: string[];
    versions: string[];
    device_names: { [key: string]: string };
    srcs: SourceInfo[];
}

export interface DeviceSelection {
    category: DeviceCategoryType | null;
    devicePioTarget: string | null;
    version: string | null;
    source: string | null;
}

export interface LoadingState {
    isLoadingAvailable: boolean; // Loading available devices list
    isLoadingVersions: boolean; // Loading versions for selected device
    isLoadingInfo: boolean; // Loading device/firmware info
    isDownloading: boolean;
    error: string | null;
}

export interface FirmwareInfo {
    devicePioTarget: string;
    version: string;
    buildDate: string;
    notes: string;
    markdownInfo: string;
    markdownError?: string;
}

export interface DownloadOption {
    id: string;
    label: string;
    mode: UpdateMode;
    available: boolean;
    icon?: string;
    description?: string;
    url?: string;
    openInNewTab?: boolean;
}

export interface UIState {
    showAdvancedOptions: boolean;
    selectedDownloadMode: string | null;
    showSecurityWarning: boolean;
    interfaceMode: InterfaceMode;
    experimentalFeatures: boolean;
    statsEnabled: boolean;
}

// Interface mode enum
export enum InterfaceMode {
    FULL = 'full',
    MINIMAL = 'minimal'
}

// API Error types
export interface APIError {
    error: string;
    status?: number;
    details?: any;
}

// Update modes for firmware downloads
export type UpdateMode = '1' | '2' | '4' | '5';

// Device type categories for UI organization
export type DeviceCategoryType = 'esp' | 'uf2' | 'rp2040';

// Chip families for manifest generation
export type ChipFamily = 'ESP32' | 'ESP32-S3' | 'ESP32-C3' | 'NRF52' | 'RP2040';

// Unified device type enum
export enum DeviceType {
    ESP32 = 'esp32',
    NRF52 = 'nrf52',
    RP2040 = 'rp2040'
}

// Configuration interface
export interface AppConfig {
    apiBaseUrl: string;
    defaultSource: string;
    timeout: number;
    retryAttempts: number;
}

// Stats API types
export interface StatsDataItem {
    key: string;
    count: number;
}

export interface StatsResponse {
    data: StatsDataItem[];
    period: number;
}

// Event types for analytics/logging
export interface DownloadEvent {
    devicePioTarget: string;
    version: string;
    mode: UpdateMode;
    timestamp: Date;
    success: boolean;
}

export interface SelectionChangeEvent {
    category: DeviceCategoryType | null;
    devicePioTarget: string | null;
    previousDevicePioTarget: string | null;
}

export interface DeviceDisplayInfo {
    devicePioTarget: string; // Previously deviceType - the PIO target from firmware
    deviceName: string; // Human-readable device name
    deviceType: DeviceType; // Unified device type
    deviceTypeCategory: DeviceCategoryType; // Device category type (temporary for API)
    availableVersions: string[]; // List of available firmware versions
    deviceInfo: FirmwareInfo | null; // Device firmware information
}

// ESP Flasher types
export interface ESPDeviceInfo {
    chip: string;
    flashSize: string;
    psramSize?: string;
    mac: string;
    features: string;
    crystal: string;
    revision: string;
    flashId: string;
    baudrate: number;
}

export interface FlashProgress {
    progress: number;
    status: string;
    error: string;
}

// Flash log entry levels
export type FlashLogLevel = 'info' | 'success' | 'warning' | 'error';

// Single line of the flashing log shown in CustomFirmwareModal
export interface FlashLogEntry {
    id: number; // Monotonic counter; used as Svelte {:key} for stable rendering
    timestamp: number; // Date.now() at the moment the entry was added
    level: FlashLogLevel; // Visual severity (info/success/warning/error)
    message: string; // Already-localized, ready-to-render text
    isSeparator?: boolean; // True for the session-separator marker
}

export interface FirmwareFile {
    file: File;
    content: Uint8Array;
    size: number;
    name: string;
}

export interface SelectedFirmwareFile {
    filename: string;
    address: string;
    file: FirmwareFile;
    hasDownloadError?: boolean; // Download error or empty/0-byte file (written only by download source / handleFileSelect)
    downloadErrorMessage?: string; // Generic user-facing message (NOT raw throws text)
    downloadErrorCode?: string; // Technical error reason (HTTP status / exception text), shown near the file
    hasValidationError?: boolean; // Compatibility validation error (written only by reactive validation)
    validationErrorMessage?: string;
    isRetryable?: boolean; // true: network error (retry makes sense); false: local 0-byte file
    isDownloading?: boolean;
    downloadProgress?: number;
    fileSize?: number;
    isEnabled?: boolean; // If false, file is ignored during flashing and validation
    userEdited?: boolean; // If true, address was manually edited and should not be auto-recalculated
    loggedAddressKey?: string; // Dedup key for address-basis logging: `${address}|${source}`
}

export interface ZipExtractionResult {
    extractedFiles: File[];
    totalFiles: number;
    extractedCount: number;
    skippedCount: number;
}

export interface FlashOptions {
    baudrate: number;
    address: string;
    onProgress?: (progress: FlashProgress) => void;
}

// Firmware metadata types
export interface FirmwareMetadataFile {
    name: string;
    md5: string;
    bytes: number;
}

export interface FirmwareMetadataPartition {
    name: string;
    type: string;
    subtype: string;
    offset: string;
    size: string;
    flags: string;
}

export interface FirmwareMetadata {
    version: string;
    build_epoch: number;
    board: string;
    mcu: string;
    repo: string;
    files: FirmwareMetadataFile[];
    part: FirmwareMetadataPartition[];
    has_mui: boolean;
    has_inkhud: boolean;
}

// Extended manifest part with classification for internal use
export interface ManifestPartExtended extends ManifestPart {
    partType: 'firmware' | 'ota' | 'filesystem';
}

// Extended manifest build for internal processing
export interface ManifestBuildExtended extends ManifestBuild {
    parts: ManifestPartExtended[];
}

// Extended manifest response for internal processing
export interface ManifestMetadata extends Omit<ManifestResponse, 'builds'> {
    builds: ManifestBuildExtended[];
}

// Union type for both metadata formats
export type FirmwareMetadataExtended = FirmwareMetadata | ManifestMetadata;

// Flash address result
export interface FlashAddressResult {
    address: string;
    type: 'firmware' | 'ota' | 'filesystem';
    description: string;
    filename?: string; // Optional filename for the flash operation
    source?: 'metadata' | 'partitions' | 'pattern'; // What the address was determined from (for logging)
}

// Validation error codes
export const ValidationErrors = {
    UNKNOWN_ERROR: -1,
    FILES_CONFLICT: -2,
    CHIP_MISMATCH: -3
} as const;

export type ValidationError = (typeof ValidationErrors)[keyof typeof ValidationErrors];

// Memory map segment types
export interface MemorySegment {
    address: number; // Starting address in bytes
    size: number; // Size in bytes
    type: 'firmware' | 'ota' | 'filesystem';
    filename: string;
    color: string; // Segment color
}

// ==================== FOOTER TYPES ====================

// Footer link with optional language filter
export interface FooterLink {
    name: string;
    href: string;
    description: string;
    langFilter?: string; // Optional: comma-separated list of locales (e.g., 'ru' or 'ru,en')
}

// Useful link for external resources
export interface UsefullLink {
    url: string;
    title: string;
    description: string;
    icon: string;
}

// ==================== PINOUT TYPES ====================

export type PinCategory =
    | 'button'
    | 'lora'
    | 'lora_power'
    | 'power'
    | 'led'
    | 'audio'
    | 'i2c'
    | 'uart'
    | 'gps'
    | 'gps_config'
    | 'led_config'
    | 'spi'
    | 'other';

export interface PinDefine {
    [key: string]: string; // e.g., "LORA_SCK": "10"
}

export interface PinDefines {
    button?: PinDefine;
    lora?: PinDefine;
    lora_power?: PinDefine;
    power?: PinDefine;
    led?: PinDefine;
    audio?: PinDefine;
    i2c?: PinDefine;
    uart?: PinDefine;
    gps?: PinDefine;
    gps_config?: PinDefine;
    led_config?: PinDefine;
    spi?: PinDefine;
    other?: PinDefine;
}

export interface PinSummary {
    button?: number;
    lora?: number;
    lora_power?: number;
    power?: number;
    led?: number;
    audio?: number;
    i2c?: number;
    uart?: number;
    gps?: number;
    gps_config?: number;
    led_config?: number;
    other?: number;
}

export interface BoardVariantConfig {
    [key: string]: Record<string, string>; // Config categories like system, battery, lora, etc.
}

export interface BoardVariant {
    file: string;
    board: string;
    family: string;
    pins: PinDefines;
    config?: BoardVariantConfig;
}

export interface PinoutVariant {
    [boardName: string]: BoardVariant;
}

export interface PinoutData {
    metadata: {
        total_variants: number;
        generated_date: string;
        format_version: string;
        source_dir: string;
        total_variants_including_aliases?: number;
    };
    variants: PinoutVariant; // Flat structure: boardName -> BoardVariant (v2.0)
}

// One file in the pinouts catalog: its source filename (sort key + diagnostics)
// paired with the parsed PinoutData. The runtime catalog is an alphabetically
// sorted array of these (loaded by loadPinoutData).
export interface PinoutCatalogFile {
    fileName: string; // bare filename, e.g. "meshtastic.json" — sort key + diagnostics
    data: PinoutData; // parsed file content (metadata + variants)
}

// Response of GET /api/pinouts: filtered variants for one device (buildName),
// merged from the repository's pinouts catalog (newest firmware version wins).
// `device` is the buildName; `pioTarget` is resolved from its device.info and
// used as the key into `variants` (pio_target -> BoardVariant, format 2.0).
export interface PinoutApiResponse {
    device: string;
    // `source`/`pioTarget` are null in fallback responses (unresolved repo /
    // missing device.info); the frontend only reads variants/builds.
    source: string | null;
    pioTarget: string | null;
    variants: PinoutVariant; // pioTarget -> BoardVariant (format 2.0)
    builds: { buildName: string; pioTarget: string }[]; // builds with a found pinout (selector source)
    files: { fileName: string; version: string; generated_date?: string }[];
}

// UI Types for pinout visualization
export interface PinInfo {
    name: string; // e.g., "LORA_SCK"
    pinNumber: string; // e.g., "10" or "P1.04" for NRF52
    category: PinCategory;
    description?: string;
}

export interface ConfigInfo {
    name: string; // Config key, e.g., "HAS_WIFI"
    value: string; // Config value, e.g., "1"
    category: string; // Category, e.g., "system", "battery"
}

// ==================== MESHTASTIC TYPES ====================

export interface MeshtasticDeviceInfo {
    nodeName: string;
    longName?: string;
    shortName?: string;
    nodeNum: number;
    firmwareVersion: string;
    hardwareModel: string;
    pioEnv: string;
    macAddress?: string;
}

export interface MeshtasticNodeMetrics {
    batteryLevel?: number; // 0-100
    voltage?: number; // in volts
    chUtil?: number; // Channel utilization (0-100)
    airUtil?: number; // Air utilization (0-100)
    time?: number; // Timestamp

    // LocalStats fields
    uptimeSeconds?: number;
    numPacketsTx?: number;
    numPacketsRx?: number;
    numPacketsRxBad?: number;
    numRxDupe?: number;
    numTxRelay?: number;
    numTxRelayCanceled?: number;
    numTxDropped?: number;
    heapFreeBytes?: number;
    heapTotalBytes?: number;

    // EnvironmentMetrics fields
    temperature?: number;
    relativeHumidity?: number;
    barometricPressure?: number;
    gasResistance?: number;
    current?: number;
    iaq?: number;
}

export interface MeshtasticNodeStats {
    totalNodes: number;
    onlineNodes: number;
}

export type MeshtasticConnectionStatus =
    | 'disconnected'
    | 'connecting'
    | 'connected'
    | 'configuring'
    | 'configured'
    | 'reconnecting'
    | 'restarting';

export interface MeshtasticConnectionOptions {
    baudRate?: number;
    heartbeatInterval?: number;
    autoConfigure?: boolean;
}

export interface MeshtasticConfigReadResult<T> {
    config: T;
    pending: boolean;
}

export interface MeshtasticChannelInfo {
    index: number;
    config: any;
    pending: boolean;
}

export interface MeshtasticOwnerInfo {
    owner: any;
    pending: boolean;
}

export interface MeshtasticEventCallbacks {
    onDeviceStatus?: (status: MeshtasticConnectionStatus) => void;
    onMyNodeInfo?: (nodeInfo: MeshtasticDeviceInfo) => void;
    onNodeStatsUpdate?: (stats: MeshtasticNodeStats) => void;
    onMetricsUpdate?: (metrics: MeshtasticNodeMetrics) => void;
    onConfigPacket?: (config: any) => void;
    onModuleConfigPacket?: (config: any) => void;
    onChannelPacket?: (channel: any) => void;
    onUserPacket?: (user: any) => void;
    onMessagePacket?: (data: any) => void;
    onMeshPacket?: (data: any) => void;
    onError?: (error: Error) => void;
}

export interface MeshtasticFullConfig {
    version?: string;
    timestamp?: string;
    deviceInfo?: MeshtasticDeviceInfo;
    localConfig?: Record<string, any>;
    moduleConfig?: Record<string, any>;
    channels?: MeshtasticChannelInfo[];
    owner?: any;
}

// Configuration selection for partial upload
export interface MeshtasticConfigSelection {
    localConfig: {
        enabled: boolean;
        sections: string[];
    };
    moduleConfig: {
        enabled: boolean;
        sections: string[];
    };
    includeChannels: boolean;
    includeOwner: boolean;
}

/**
 * Configuration changes tracking
 * Represents which sections and parameters have been modified
 */
export interface MeshtasticConfigChanges {
    localConfig: Record<string, string[] | 'all'>;
    moduleConfig: Record<string, string[] | 'all'>;
    channels: string[] | 'all' | null;
    owner: string[] | 'all' | null;
}

/**
 * Tooltip state for showing parameter changes
 */
export interface TooltipState {
    visible: boolean;
    x: number;
    y: number;
    content: string;
}

// ==================== NEWS FEED TYPES ====================

export interface NewsItem {
    id: number;
    start_date: string;
    seq_id: number;
    end_date: string | null;
    title_markdown: string;
    body_markdown: string;
    is_pinned: boolean;
    pin_order: number;
}

export interface NewsResponse {
    news: NewsItem[];
}

// Main page news feed state (owned by stores.ts)
export interface NewsFeedState {
    items: NewsItem[]; // date desc, pinned excluded (modal-only, user decision 2026-08-14)
    loading: boolean;
    failed: boolean; // true if the last request failed; local to the news card
}

// News modal page size (frontend passes it explicitly; backend default
// config.yml news.max_items_on_main stays 5)
export const NEWS_PAGE_SIZE = 7;

// ==================== TERMINAL PARSING TYPES ====================

// Token type enum for type safety
export enum TokenType {
    STR = 'str',
    BOOL = 'bool',
    STATIC = 'static',
    AVG = 'avg'
}

// Token behavior rule (firstEntrance, dropAfter)
export interface TokenBehaviorRule {
    type?: string; // Optional behavior type (e.g., 'firstEntrance')
    dropAfter?: string; // Optional regex for resetting token
}

// Parsing rule from JSON configuration
export interface ParsingRule {
    name: string; // Token name (required)
    type: TokenType; // Token type (required)
    regexp?: string; // Regex for extracting value (for str, avg)
    value?: string | boolean; // Static value (for bool, static)
    rules?: TokenBehaviorRule[]; // Behavior rules (optional)
    maxIterations?: number; // Max iterations for averaging (for avg)
    ndigits?: number; // Decimal places for rounding (for avg)
}

// Parsed token with current value
export interface ParsedToken {
    name: string; // Token name
    value: string | number | boolean | null; // Current value
    type: TokenType; // Token type
    timestamp: Date; // Last update time
}

// Averaging variable state
export interface AvgVarState {
    avg: number; // Current average
    iterations: number; // Current iteration count
    maxIterations: number; // Maximum iterations (depth)
}

// Token parser state
export interface TokenParserState {
    tokens: Map<string, ParsedToken>; // All parsed tokens
    avgVars: Map<string, AvgVarState>; // Averaging states for type=avg
    lastUpdate: Date | null; // Last parser update
}

// Token category for UI grouping
export enum TokenCategory {
    FIRST_ENTRANCE = 'firstEntrance', // Static device info
    DYNAMIC = 'dynamic', // Dynamic values (str, bool)
    AVG = 'avg', // Averaged values
    STATIC = 'static' // Static values
}

// Configuration structure for JSON parsing rules
export interface ParsingRuleConfig {
    labels: ParsingRule[];
}

// Raw parsing rule from JSON (with string type instead of enum)
export interface RawParsingRule {
    name: string;
    type: string; // 'str' | 'bool' | 'static' | 'avg'
    regexp?: string;
    value?: string | boolean;
    rules?: TokenBehaviorRule[];
    maxIterations?: number;
    ndigits?: number;
}

// Raw configuration structure for JSON parsing rules
export interface RawParsingRuleConfig {
    labels: RawParsingRule[];
}

// ==================== MESHCORE AUTOCOMPLETE TYPES ====================

// Separator type for command parameters
export type MeshcoreCommandSeparator = 'space' | 'comma' | null;

// Single command parameter definition
export interface MeshcoreCommandParam {
    name: string;
    type: 'string' | 'number' | 'enum';
    options?: string[]; // For enum type
    maxLength?: number;
}

// Meshcore command definition
export interface MeshcoreCommand {
    command: string;
    params: MeshcoreCommandParam[];
    separator: MeshcoreCommandSeparator;
    interactive?: boolean; // Commands with multi-line input (no autocomplete)
    shortDescription?: string; // Brief description of the command (1-10 words)
}

// ==================== MESHCORE CONFIGURATOR TYPES ====================

// Control hint for a config field, derived from command param type.
// 'select' | 'toggle' — for enum / on-off; 'number' — numeric input; 'text' — string input.
export type MeshcoreConfigControl = 'select' | 'toggle' | 'number' | 'text';

// Single sub-parameter of a config field (one per MeshcoreCommandParam of the set-command).
export interface MeshcoreConfigParam {
    name: string;
    type: 'string' | 'number' | 'enum';
    options?: string[];
    maxLength?: number;
}

// Descriptor of one configurable field, derived from a get<->set command pair.
export interface MeshcoreConfigField {
    /** Root key shared by `get X` / `set X`, e.g. 'radio', 'name', 'radio.rxgain'. */
    key: string;
    /** Full get command string, e.g. 'get radio'. */
    getCommand: string;
    /** Full base set command string (without param placeholders), e.g. 'set radio'. */
    setCommand: string;
    /** Params of the set-command (>=1). length>1 means a composite field (e.g. radio). */
    params: MeshcoreConfigParam[];
    /** Separator joining multi-param values on the wire (from set-command). */
    separator: MeshcoreCommandSeparator;
    /** UI control hint derived from param type(s). */
    control: MeshcoreConfigControl;
    /** Short label from the command's shortDescription. */
    label?: string;
    /** Group id from metadata (defaults to 'advanced'). */
    groupId: string;
    /** Whether changing this field requires a device reboot. */
    needsReboot?: boolean;
    /** Minimum firmware version [major, minor, patch] required for this field. */
    minVersion?: [number, number, number];
}

// Logical group of fields (e.g. 'radio', 'bridge', 'identity').
export interface MeshcoreConfigGroup {
    id: string;
    /** i18n key suffix under 'meshcoreconfig.group_*'. */
    labelKey: string;
    order: number;
    /** i18n key suffix under 'meshcoreconfig.group_hint_*' (info tooltip); absent = no hint icon. */
    hintKey?: string;
}

// Unified descriptor of any configurator command: either a get<->set setting
// (kind 'config') or a one-shot action command (kind 'action'). Both go to the
// device over serial and are treated identically by the UI.
export interface MeshcoreCommandRow {
    /** Unique id: field key for config, base command for action (e.g. 'password'). */
    id: string;
    kind: 'config' | 'action';
    label: string;
    /** Wire command base, e.g. 'set name', 'password', 'reboot'. */
    baseCommand: string;
    /** Present only for config (the matching `get X`). */
    getCommand?: string;
    params: MeshcoreConfigParam[];
    separator: MeshcoreCommandSeparator;
    control: MeshcoreConfigControl;
    groupId: string;
    /** Changing this config field requires a device reboot. */
    needsReboot?: boolean;
    /** Destructive one-shot action (reboot/erase) — needs confirmation before send. */
    danger?: boolean;
    /** Urgent one-shot action — run-now only, cannot be queued for Apply. */
    urgent?: boolean;
    /** Variadic action: the whole remainder is one value (e.g. 'region def a b c'). */
    variadic?: boolean;
    minVersion?: [number, number, number];
}

// Coerced value held by a config field (used for current/original/diff maps).
export type MeshcoreConfigValue = string | number | boolean | string[];

// Parsed value of a single get-response: either ok (coerced) or failed.
export type MeshcoreFieldValue =
    | { ok: true; value: MeshcoreConfigValue }
    | { ok: false; raw: string };

// Result of a diff: only fields whose current value differs from original.
export interface MeshcoreConfigDiff {
    /** Field keys that changed, with the set-command to send. */
    changes: { key: string; setLine: string; needsReboot: boolean }[];
    /** Whether any change requires a device reboot. */
    needsReboot: boolean;
}

// Result of parsing user input
export interface ParsedCommandInput {
    command: string;
    params: string[];
    paramCount: number;
    inQuotes: boolean;
}

// Autocomplete suggestion
export interface AutocompleteSuggestion {
    text: string; // Suggestion suffix text
    type: 'command' | 'param' | 'enum'; // Suggestion type
    command: string; // Full command name
    paramName?: string; // Param name for enum suggestions
    enumValue?: string; // Full enum value
    matchedValues?: string[]; // All matched enum values for cycling
    paramPrefix?: string; // The partial input that was matched (for cycling replacement)
    shortDescription?: string; // Brief description of the command (1-10 words)
}

// MeshCore command set tree (built from the static catalog under config/mc_command_sets/).

// A single INI-style block inside a command set file: name from the `[name]`
// header and the lines that belong to it (header excluded).
export interface McCommandSection {
    /** Section name from the header (text between [ and ]). */
    name: string;
    /** Command lines of this section (header excluded), in source order. */
    lines: string[];
}

// Result of parsing a command set file into optional preamble + named sections.
export interface McCommandFileParsed {
    /** True if at least one header line was found. */
    hasSections: boolean;
    /** Lines before the first header (preamble). Empty if file starts with a header. */
    preamble: string[];
    /** Named sections in source order. Repeated names are kept as separate entries. */
    sections: McCommandSection[];
}

// Common shape of a tree node (group or file leaf).
interface McCommandBaseNode {
    /** Display name (last path segment). */
    name: string;
    /** Path from the sets root, e.g. 'RU/MSK/1.16+'. Empty for the root group. */
    path: string;
}

// Intermediate group node (directory); nests further groups and file leaves.
export interface McCommandGroupNode extends McCommandBaseNode {
    type: 'group';
    children: McCommandTreeNode[];
}

// File leaf; carries the full glob key to resolve its raw loader.
export interface McCommandFileNode extends McCommandBaseNode {
    type: 'file';
    /** Full glob key to resolve the raw loader, e.g. '/src/lib/config/mc_command_sets/RU/MSK/1.16+/default'. */
    fullPath: string;
}

export type McCommandTreeNode = McCommandGroupNode | McCommandFileNode;

// Terminal mode type
export type TerminalMode = 'normal' | 'meshcore';

// Header disclaimer — deploy-time runtime env value (server-only, see
// routes/+layout.server.ts). Not localized: a single instance marker appended
// to the page title (H1, <title>, og:title).
export type Disclaimer = string;

// Root layout server data shape — exposed to the client through App.PageData.
export interface LayoutServerData {
    disclaimer: Disclaimer;
}

// ==================== GEOCODE TYPES ====================

export type GeocodeStatus = 'ok' | 'no_data' | 'rate_limited' | 'disabled';
export type GeocodeSource = 'cache' | 'live' | 'negative-cache' | 'miss' | 'timeout' | 'error';

export interface GeocodeResponse {
    status: GeocodeStatus;
    display_name?: string | null; // present when status === 'ok'
    raw?: Record<string, unknown> | null; // full Nominatim JSON when status === 'ok'
    source?: GeocodeSource;
    retry_after_ms?: number; // present when status === 'rate_limited'
}

// --- GeoJSON zone catalog (task 72) ---------------------------------------
// GeoJSON coordinates are [lon, lat]; Leaflet works in [lat, lon]. Conversion is
// centralized in zoneGeometry.ts.

// A GeoJSON Polygon coordinate ring: array of [lon, lat] positions.
export type PolygonRing = [number, number][];
// Polygon = outer ring + optional holes. MultiPolygon = array of polygons.
export type PolygonCoords = PolygonRing[];
export type MultiPolygonCoords = PolygonCoords[];

export type ZoneGeometry =
    | { type: 'Polygon'; coordinates: PolygonCoords }
    | { type: 'MultiPolygon'; coordinates: MultiPolygonCoords };

// Meshcore radio preset — mirrors `set radio {freq},{bw},{sf},{cr}`.
export interface RadioSpec {
    freq: number;
    bw: number;
    sf: number;
    cr: number;
}

// A meshcore zone preset, stored nested as `properties.meshcore` /
// `metadata.meshcore` in the catalog GeoJSON (task 72). ALL fields are optional:
// a zone may carry any subset (including none) — it is valid as long as it has a
// geometry. `regions` is the region-def characteristic; `radio`/`pathHashMode`
// the radio preset; `nameTemplate` a node-name composer template; `docUrl` a link
// to a settings document. `commands` is an optional list of arbitrary meshcore
// command lines (task 79) — no validation, applied verbatim by the configurator.
// In-memory models keep `regions` as a `string` ('' =
// not set) for lookup convenience; the nested structure is assembled at
// serialization boundaries (zoneExport.serializeGroup), omitting empty fields.
export interface MeshcoreZoneSettings {
    regions?: string;
    radio?: RadioSpec;
    pathHashMode?: string; // "0" | "1" | "2" — matches `set path.hash.mode` options
    nameTemplate?: string; // e.g. "[NN|DZ|BOR]-[AVT|KAN]-[ID]" (parsed by nameTemplate.ts)
    docUrl?: string; // link to a settings document
    level?: number; // zone hierarchy level 1-5 (1=country broadest, 5=city district); default 1
    commands?: string[]; // extra meshcore command lines, applied as-is (task 79)
}

// Named settings preset ("settings group" in UI terms) inside one zone group
// (task 82). `name` is unique within the zone group; at most one member
// carries `isDefault: true`. `level` is deliberately NOT part of a preset:
// it is a property of the whole zone group (hierarchy attribute), kept as the
// single flat field next to `settingsPresets` in the file (see RSR task 82
// §3.0). Stored as an element of `metadata.meshcore.settingsPresets`.
export type NamedMeshcoreSettings = Omit<MeshcoreZoneSettings, 'level'> & {
    name: string;
    isDefault?: boolean;
};

// A zone group's full settings payload: legacy flat preset (including the
// zone group's own `level`) OR named presets (task 82) — never both;
// serialization and update paths enforce the exclusivity
// (zoneSettingsPresets.applySettingsPresets).
export interface ZoneGroupSettings extends MeshcoreZoneSettings {
    settingsPresets?: NamedMeshcoreSettings[];
}

// metadata.meshcore of a serialized group file: the group settings payload
// (flat XOR presets — contract 82) plus the group-level `inherit` flag
// (task 87) — an attribute of the whole group like `level`, never a preset
// field. Stored verbatim when set; absence = not configured.
export type ZoneGroupFileSettings = ZoneGroupSettings & { inherit?: boolean };

// One normalized catalog feature. `bbox` is precomputed at parse time for the
// lookup prefilter ([minLon, minLat, maxLon, maxLat]).
export interface ZoneFeature {
    id: string;
    geometry: ZoneGeometry;
    bbox: [number, number, number, number];
    regions: string; // value for `region def` (tokens separated by spaces); '' = not set
    group?: string; // cosmetic label for the editor/export only
    groupName?: string; // display name of the owning catalog group, stamped at catalog build (task 87)
    radio?: RadioSpec; // per-zone radio preset (from properties.meshcore.radio)
    pathHashMode?: string; // per-zone path hash mode (from properties.meshcore.pathHashMode)
    nameTemplate?: string; // per-zone node-name template (from properties.meshcore.nameTemplate)
    docUrl?: string; // per-zone settings-document link (from properties.meshcore.docUrl)
    level?: number; // zone hierarchy level 1-5 (default 1; 1=country, 5=city district)
    // Group-level inheritance flag (task 87): stamped from the owning group's
    // metadata — only an explicit `true` pulls in the coarser zones containing
    // this zone; false/absent = no inheritance.
    inherit?: boolean;
    commands?: string[]; // extra meshcore command lines (from properties.meshcore.commands)
    // Named settings presets of the owning group (task 82), attached at parse
    // time from `metadata.meshcore.settingsPresets` — memory-only, never
    // serialized back onto the feature (`properties.meshcore` is not written).
    settingPresets?: NamedMeshcoreSettings[];
    properties: Record<string, unknown>; // open object — extensible characteristics
}

export type ZoneCatalogStatus = 'ok' | 'unavailable';

export interface ZoneCatalog {
    status: ZoneCatalogStatus;
    features: ZoneFeature[];
    reason?: 'empty_catalog' | 'fetch_failed' | 'invalid'; // when unavailable
    schema?: number;
}

// A published group file loaded from static/data/groups/*.geojson: one group
// (name + regions) with its polygon features.
export interface GroupFile {
    url: string;
    filename: string;
    name: string;
    regions: string;
    radio?: RadioSpec; // group radio preset (from metadata.meshcore.radio)
    pathHashMode?: string; // group path hash mode (from metadata.meshcore.pathHashMode)
    nameTemplate?: string; // group node-name template (from metadata.meshcore.nameTemplate)
    docUrl?: string; // group settings-document link (from metadata.meshcore.docUrl)
    level?: number; // group zone hierarchy level 1-5 (default 1)
    // Task 87 addition: stored value — false = the group cuts the inheritance
    // chain (nothing coarser participates); absent/true = inherits.
    inherit?: boolean;
    commands?: string[]; // extra meshcore command lines (from metadata.meshcore.commands)
    // Named settings presets (task 82); when present, the flat settings fields
    // above are not filled from metadata (presets take priority, RSR §3.7).
    settingsPresets?: NamedMeshcoreSettings[];
    author?: string; // who filled the group in (from metadata.author)
    features: ZoneFeature[];
}

// A base administrative-boundary file loaded from static/data/boundaries/*.geojson
// (no characteristics; reference shapes for creating zones).
export interface BoundaryFile {
    url: string;
    filename: string;
    fc: GeoJSON.FeatureCollection;
}

export type ZoneLookupStatus = 'hit' | 'miss' | 'unavailable';

// One applied source of a merged result (task 87): a zone whose polygon
// contains the point. presetNames — names of the zone's OWN settings groups
// (task 82) that participated in the merge; the ACTUALLY applied group is a
// picker-level fact (the active selection), not a per-zone one.
export interface ZoneResultSource {
    zoneId: string;
    zoneName: string; // display name of the zone (catalog group name), fallback: feature.group/id
    level: number;
    presetNames?: string[];
}

export interface ZoneRegionResult {
    tokens: string[]; // regions.split(/\s+/) on hit; [] otherwise
    status: ZoneLookupStatus;
    regions?: string; // original properties.regions on hit
    zoneId?: string; // feature id on hit
    radio?: RadioSpec; // per-zone radio preset on hit (from properties.meshcore.radio)
    pathHashMode?: string; // per-zone path hash mode on hit (from properties.meshcore.pathHashMode)
    nameTemplate?: string; // per-zone node-name template on hit
    docUrl?: string; // per-zone settings-document link on hit
    level?: number; // zone hierarchy level of the resolved (most specific) zone on hit
    commands?: string[]; // extra meshcore command lines of the resolved zone on hit
    // All named settings presets attached to the resolved zone (task 82);
    // flat fields above are the ones of the applied preset (default/only) or
    // empty when several presets exist without a default one.
    settingPresets?: NamedMeshcoreSettings[];
    selectedPreset?: string; // name of the applied preset, when one was applied
    // Task 87: all zones of the inheritance chain, MOST SPECIFIC FIRST
    // (display order of the result panel). Single hit — exactly one entry.
    sources?: ZoneResultSource[];
    // Stable composite key of the chain (source zoneIds, most specific first,
    // joined '|') — identity of the zone set for selector reseeding and metrics.
    zoneKey?: string;
    reason?: 'empty_catalog' | 'fetch_failed' | 'invalid'; // when unavailable
}

// Result returned by the coordinate picker: coordinates and/or a region lookup.
export interface PickerResult {
    coords: { lat: number; lon: number } | null; // null when "coordinates" toggle is off
    region: ZoneRegionResult | null; // null when "regions" toggle is off; else lookup result
}

// --- Addressable modals (task 78): direct-URL dialogs ----------------------
// Task 83 adds every inventory modal: stats, news, pinout, zones-editor,
// zone-settings, json-preview, meshcore-config, meshtastic-device,
// custom-firmware, terminal, backup-confirm, geocode-response. A link
// recipient always gets the modal's start state (PRD: start state, not an
// error); context-carrying modals read their context (?t=/?g=) themselves.
export type AddressableModalId =
    | 'coords'
    | 'stats'
    | 'news'
    | 'pinout'
    | 'zones-editor'
    | 'zone-settings'
    | 'json-preview'
    | 'meshcore-config'
    | 'meshtastic-device'
    | 'custom-firmware'
    | 'terminal'
    | 'backup-confirm'
    | 'geocode-response';
// Picker nested dialogs only (task 78). NOTE: the 'zones' layer is the zone
// editor as a picker overlay; 'zones-editor' is the SAME component addressed
// as a standalone modal - different mechanisms, do not mix them.
export type AddressableModalLayerId = 'zones' | 'geocode';
// Shallow-routing state stored in history entries (pushState 2nd argument).
export interface ModalHistoryState {
    modal?: AddressableModalId;
    modalLayer?: AddressableModalLayerId;
}

// --- Zone editor model (task 72 drawing tool) -----------------------------

// A group assigns one `regions` value to many polygons. `name` is a human label
// chosen at creation; `regions` is the region-def characteristic. `originUrl`
// is set when the group was loaded from a published file for editing (used to
// exclude it from the overlap check and to mark it as "editing").
export interface ZoneGroup {
    id: string;
    name: string;
    regions: string;
    radio?: RadioSpec; // group radio preset (set radio), edited via the ⚙️ modal
    pathHashMode?: string; // group path hash mode (set path.hash.mode)
    nameTemplate?: string; // group node-name template
    docUrl?: string; // group settings-document link
    level?: number; // group zone hierarchy level 1-5 (default 1)
    // Task 87 addition: stored value — false = does not inherit (chain cut),
    // true = inherits explicitly, absent = not configured (inherits by
    // default). The editor checkbox mirrors this value.
    inherit?: boolean;
    commands?: string[]; // extra meshcore command lines (task 79)
    // Named settings presets (task 82) — mutually exclusive with the flat
    // settings fields above (enforced by zoneSettingsPresets.applySettingsPresets).
    settingsPresets?: NamedMeshcoreSettings[];
    author?: string; // who filled the group in (optional catalog metadata)
    originUrl?: string;
}

// Circle stored as center ([lat, lon]) + radius until converted to a polygon.
export interface CircleSpec {
    center: [number, number];
    radiusMeters: number;
}

// One polygon drawn by the configurator. `geom` is either a ready polygon
// (Polygon/MultiPolygon in [lon, lat]) or a circle spec (converted on demand).
export interface EditorPolygon {
    id: string;
    groupId: string | null;
    kind: 'polygon' | 'circle';
    geom: ZoneGeometry | CircleSpec;
    /** Display label (e.g. the boundary name when created from a click). */
    label?: string;
}

// Missing required upload fields of one zone group (task 84 П3; regions is
// deliberately NOT among them — optional since the regions-optionality task,
// the server does not require it either). The UI localizes every key;
// submittableGroups derives its boolean from the same structure — a single
// source of truth for the criteria.
export type UploadFieldIssue = 'name' | 'doc_url' | 'zones';
export interface GroupUploadIssues {
    groupId: string;
    /** Flat-state fields + name/zones (grouped groups never carry flat docUrl). */
    fields: UploadFieldIssue[];
    /** Grouped state only: per named preset, its missing fields. */
    presets: { name: string; fields: UploadFieldIssue[] }[];
}

// A resolved zone ready for export (circles already converted to polygons).
// Per-polygon export settings are legacy: new files (task 82) write settings
// only into `metadata.meshcore`, so these fields are no longer populated by
// the export path — regions validation moved to the group/preset level.
export interface ExportZone {
    id: string;
    geometry: ZoneGeometry;
    regions?: string;
    group?: string;
    radio?: RadioSpec;
    pathHashMode?: string;
    nameTemplate?: string;
    docUrl?: string;
    level?: number;
    properties?: Record<string, unknown>;
}

// --- Zones upload / moderation (task 77) ------------------------------------

// One side of a conflict pair: which file/feature it belongs to (for display).
export interface ZoneConflictRef {
    file: string; // pending file name or published file name
    id: string; // feature id
    name?: string; // properties.name, when present
    level: number; // effective hierarchy level (for display)
}

// A conflict found by zoneConflicts.findZoneConflicts: two features that may
// not overlap per the task-72 rules. 'within' = both in the same pending file;
// 'published' = pending feature vs an already published one.
export interface ZoneConflictPair {
    kind: 'within' | 'published';
    a: ZoneConflictRef;
    b: ZoneConflictRef;
}

// Machine-readable rejection codes of the zones upload/moderation API (client
// localizes the message by code; hardware values like filenames are not
// localized — they are substituted as-is).
export type ZonesUploadErrorCode =
    | 'invalid_json'
    | 'invalid_filename'
    | 'file_too_large'
    | 'quota_exceeded'
    | 'invalid_format'
    | 'doc_url_missing'
    | 'rate_limited'
    | 'not_found'
    | 'name_conflict'
    | 'conflicts'
    | 'network'
    | 'internal';

export interface ZonesUploadError {
    code: ZonesUploadErrorCode;
    message?: string;
    conflicts?: ZoneConflictPair[]; // with code 'conflicts' (approve)
    retryAfterS?: number; // with code 'rate_limited'
}

// Metadata row of one file in the pending directory (GET /api/zones/pending).
export interface PendingFileInfo {
    filename: string;
    sizeBytes: number;
    receivedAt: string; // mtime, ISO-8601
    name?: string;
    regions?: string;
    level?: number;
    docUrl?: string;
    radio?: RadioSpec;
    pathHashMode?: string;
    nameTemplate?: string;
    commands?: string[]; // extra meshcore command lines of the preset
    // Named settings presets of the pending file (task 82); for grouped files
    // the flat summary fields above stay empty and the presets carry the data.
    settingsPresets?: NamedMeshcoreSettings[];
    author?: string;
    featureCount: number;
}

// Result of one client-side upload attempt (uploadZoneFile).
export interface ZonesUploadResult {
    ok: boolean;
    filename: string;
    error?: ZonesUploadError;
}
