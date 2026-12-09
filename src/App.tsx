import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronRight,
  CircleHelp,
  Copy,
  ClipboardPaste,
  Monitor,
  Moon,
  Sun,
} from "lucide-react";
import { copy, type Language } from "./i18n";
import { municipalities } from "./municipalities";
import { generateName, normalizeSegment } from "./nameGenerator";
import { countryOptions, isValidPlaceCode, loadPlaceNames, normalizePlaceCode, placeExamples } from "./placeCodes";
import { roles } from "./roles";
import { parseName, type NamingMode } from "./nameParser";

type Theme = "system" | "light" | "dark";

function readPreference<T extends string>(key: string, fallback: T): T {
  const value = localStorage.getItem(key);
  return (value || fallback) as T;
}

export default function App() {
  const [language, setLanguage] = useState<Language>(() =>
    readPreference("language", "nb"),
  );
  const [theme, setTheme] = useState<Theme>(() =>
    readPreference("theme", "system"),
  );
  const [role, setRole] = useState("");
  const [mode, setMode] = useState<NamingMode>("national");
  const [country, setCountry] = useState("NO");
  const [placeCode, setPlaceCode] = useState("");
  const [municipality, setMunicipality] = useState("");
  const [location, setLocation] = useState("");
  const [owner, setOwner] = useState("");
  const [suffix, setSuffix] = useState("");
  const [copied, setCopied] = useState(false);
  const [importError, setImportError] = useState<"invalidName" | "pasteUnavailable">();
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [lookup, setLookup] = useState<{
    country: string;
    names: Record<string, string> | null;
  }>();
  const text = copy[language];

  const international = mode === "international";
  const foreign = country !== "NO";
  const validPlaceCode = isValidPlaceCode(placeCode);
  const lookupCountry = foreign && validPlaceCode ? country : "";
  const shortCode = foreign ? (validPlaceCode ? placeCode : "") : municipality;
  const locationCode = international && shortCode ? country + shortCode : shortCode;
  const countries = useMemo(() => countryOptions(language), [language]);
  const example = placeExamples[country];
  const advancedState = [
    foreign && (countries.find(({ code }) => code === country)?.name ?? country),
    international && text.international,
    normalizeSegment(suffix) && text.suffixSet,
  ].filter(Boolean).join(" · ");

  const result = useMemo(
    () => generateName({ role, municipality: locationCode, location, owner, suffix }),
    [role, locationCode, location, owner, suffix],
  );

  useEffect(() => {
    if (!lookupCountry) return;
    const controller = new AbortController();
    loadPlaceNames(lookupCountry, controller.signal).then(
      (names) => {
        if (!controller.signal.aborted) setLookup({ country: lookupCountry, names });
      },
      () => {
        if (!controller.signal.aborted) setLookup({ country: lookupCountry, names: null });
      },
    );
    return () => controller.abort();
  }, [lookupCountry]);

  useEffect(() => {
    localStorage.setItem("language", language);
    document.documentElement.lang = language;
    document.title = text.title;
  }, [language, text.title]);

  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = () => {
      const resolved =
        theme === "system" ? (media.matches ? "dark" : "light") : theme;
      document.documentElement.dataset.theme = resolved;
    };
    applyTheme();
    media.addEventListener("change", applyTheme);
    localStorage.setItem("theme", theme);
    return () => media.removeEventListener("change", applyTheme);
  }, [theme]);

  useEffect(() => setCopied(false), [result.displayName]);

  useEffect(() => setImportError(undefined), [role, mode, country, placeCode, municipality, location, owner, suffix]);

  function importName(value: string) {
    const parsed = parseName(value, country);
    if (!parsed) {
      setImportError("invalidName");
      return;
    }
    setRole(parsed.role);
    setMode(parsed.mode);
    setCountry(parsed.country);
    setMunicipality(parsed.municipality);
    setPlaceCode(parsed.placeCode);
    setLocation(parsed.location);
    setOwner(parsed.owner);
    setSuffix(parsed.suffix);
    setCopied(false);
    setImportError(undefined);
  }

  useEffect(() => {
    function handlePaste(event: ClipboardEvent) {
      const target = event.composedPath()[0];
      if (
        target instanceof HTMLElement &&
        (target.closest("input, textarea") || target.isContentEditable)
      ) return;
      if (!event.clipboardData) return;
      event.preventDefault();
      importName(event.clipboardData.getData("text/plain"));
    }
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [country]);

  async function pasteName() {
    try {
      importName(await navigator.clipboard.readText());
    } catch {
      setImportError("pasteUnavailable");
    }
  }

  async function copyName() {
    if (!result.copyable) return;
    await navigator.clipboard.writeText(result.displayName);
    setCopied(true);
  }

  const invalidPlaceCode = foreign && placeCode !== "" && !validPlaceCode;
  const status = importError ? text[importError] : invalidPlaceCode
    ? text.invalidPlaceCode
    : result.missingRequired
      ? text.missing
      : result.truncated
        ? text.truncated(result.fullBytes)
        : !result.copyable
          ? text.tooLong
          : null;
  let lookupStatus = "";
  if (lookupCountry) {
    if (lookup?.country !== lookupCountry) {
      lookupStatus = text.lookupLoading;
    } else if (!lookup.names) {
      lookupStatus = text.lookupUnavailable;
    } else {
      const placeName = lookup.names[placeCode];
      lookupStatus = placeName ? `${country}${placeCode} — ${placeName}` : text.lookupNoMatch;
    }
  }
  const resultStatus = [status, lookupStatus].filter(Boolean).join(" · ");

  return (
    <main className="page-shell">
      <header className="header">
        <h1>{text.title}</h1>
        <div className="header-controls">
          <label className="language-control">
            <span className="sr-only">{text.language}</span>
            <select
              value={language}
              onChange={(event) => setLanguage(event.target.value as Language)}
              aria-label={text.language}
            >
              <option value="nb">Norsk</option>
              <option value="en">English</option>
            </select>
          </label>

          <div className="segmented-control theme-control" role="group" aria-label={text.theme}>
            {(
              [
                ["system", Monitor, text.system],
                ["light", Sun, text.light],
                ["dark", Moon, text.dark],
              ] as const
            ).map(([value, Icon, label]) => (
              <button
                key={value}
                type="button"
                aria-label={label}
                aria-pressed={theme === value}
                title={label}
                onClick={() => setTheme(value)}
              >
                <Icon aria-hidden="true" />
              </button>
            ))}
          </div>

          <a
            className="help-link"
            href="https://github.com/wilhel1812/nodenavngenerator#readme"
            target="_blank"
            rel="noreferrer"
            aria-label={text.convention}
            title={text.convention}
          >
            <CircleHelp aria-hidden="true" />
          </a>
        </div>
      </header>

      <section className="form-grid" aria-label={text.title}>
        <label className="field">
          <span>
            {text.role} <b aria-hidden="true">*</b>
          </span>
          <select
            data-testid="role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="">{text.chooseRole}</option>
            {roles.map((item) => (
              <option key={item.code} value={item.code}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>
            {foreign ? text.placeCode : text.municipality} <b aria-hidden="true">*</b>
          </span>
          {foreign ? (
            <input
              value={placeCode}
              onChange={(event) => setPlaceCode(normalizePlaceCode(event.target.value))}
              placeholder={example?.code}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={invalidPlaceCode || undefined}
              aria-describedby="result-status"
            />
          ) : (
            <select
              data-testid="municipality"
              value={municipality}
              onChange={(event) => setMunicipality(event.target.value)}
            >
              <option value="">{text.chooseMunicipality}</option>
              {municipalities.map((item) => (
                <option key={item.number} value={item.code}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
        </label>

        <label className="field">
          <span>
            {text.location} <b aria-hidden="true">*</b>
          </span>
          <input
            data-testid="location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder={foreign ? example?.location : text.locationPlaceholder}
            autoComplete="off"
          />
        </label>

        <label className="field">
          <span>{text.owner}</span>
          <input
            data-testid="owner"
            value={owner}
            onChange={(event) => setOwner(event.target.value)}
            placeholder={text.ownerPlaceholder}
            autoComplete="off"
          />
        </label>
      </section>

      <div
        className={`result-panel ${
          status ? "result-panel-warning" : "result-panel-valid"
        }`}
      >
        <button
          type="button"
          className="result-copy"
          onClick={copyName}
          disabled={!result.copyable}
          aria-label={copied ? text.copied : text.copy}
          aria-describedby={resultStatus ? "result-status" : undefined}
        />
        <span className="result-name">
          {result.displayName || <span aria-hidden="true">—</span>}
        </span>
        <div className="result-actions">
          <span className="copy-affordance" aria-hidden="true">
            {copied ? (
              <Check aria-hidden="true" />
            ) : (
              <Copy aria-hidden="true" />
            )}
            <span>{copied ? text.copied : text.copy}</span>
          </span>
          <button
            type="button"
            className="paste-action"
            onClick={pasteName}
            aria-label={text.paste}
            title={text.paste}
          >
            <ClipboardPaste aria-hidden="true" />
          </button>
        </div>
        <span className="byte-count">
          {text.byteCount(result.displayBytes)}
        </span>
        {(foreign || resultStatus) && (
          <span className="status-message" id="result-status" aria-live="polite">
            {resultStatus}
          </span>
        )}
      </div>

      {result.multibyte.length > 0 && (
        <p className="multibyte-note" aria-live="polite">
          {result.multibyte
            .map(({ character, count, totalBytes, bytesEach }) =>
              count === 1
                ? text.multibyteSingle(character, bytesEach)
                : text.multibyteMultiple(
                    character,
                    count,
                    totalBytes,
                    bytesEach,
                  ),
            )
            .join(" ")}
        </p>
      )}

      <div className="advanced-options">
        <button
          className="advanced-toggle"
          type="button"
          aria-expanded={advancedOpen}
          aria-controls="advanced-settings"
          onClick={() => setAdvancedOpen((open) => !open)}
        >
          <ChevronRight aria-hidden="true" />
          <span>
            {text.advanced}
            {!advancedOpen && advancedState && <span className="advanced-state"> · {advancedState}</span>}
          </span>
        </button>
        <div className="advanced-panel" id="advanced-settings" inert={!advancedOpen}>
          <div className="advanced-clip">
            <div className="advanced-fields">
              <div className="country-settings">
                <label className="field">
                  <span>{text.country}</span>
                  <select
                    value={country}
                    onChange={(event) => {
                      setCountry(event.target.value);
                      setPlaceCode("");
                      setLookup(undefined);
                    }}
                  >
                    {countries.map(({ code, name }) => (
                      <option key={code} value={code}>
                        {name} ({code})
                      </option>
                    ))}
                  </select>
                </label>

                <div className="segmented-control mode-control" role="group" aria-label={text.mode}>
                  {(["national", "international"] as const).map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={mode === value}
                      onClick={() => setMode(value)}
                    >
                      {text[value]}
                    </button>
                  ))}
                </div>
              </div>

              <label className="field">
                <span>{text.suffix}</span>
                <input
                  data-testid="suffix"
                  value={suffix}
                  onChange={(event) => setSuffix(event.target.value)}
                  autoComplete="off"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
