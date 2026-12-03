"use client";

import { useState } from "react";
import type { SiteContent } from "../../lib/site-content";
import { saveSiteContent } from "../actions/site-content";
import SiteImageUpload from "./site-image-upload";

type EditorValue = string | number | boolean | null | EditorValue[] | { [key: string]: EditorValue };
type PathPart = string | number;

function toEditorValue(value: unknown): EditorValue {
  if (value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  if (Array.isArray(value)) return value.map(toEditorValue);
  if (typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, child]) => [key, toEditorValue(child)]),
    );
  }
  return "";
}

function toEditorObject(value: EditorValue): { [key: string]: EditorValue } {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : {};
}

function labelForKey(key: string) {
  return key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function updateAtPath(value: EditorValue, path: PathPart[], nextValue: EditorValue): EditorValue {
  if (path.length === 0) return nextValue;
  const [part, ...remaining] = path;
  if (Array.isArray(value)) {
    const index = Number(part);
    return value.map((item, itemIndex) =>
      itemIndex === index ? updateAtPath(item, remaining, nextValue) : item,
    );
  }
  if (typeof value === "object" && value !== null) {
    return {
      ...value,
      [String(part)]: updateAtPath(value[String(part)], remaining, nextValue),
    };
  }
  return value;
}

function emptyLike(value: EditorValue): EditorValue {
  if (typeof value === "string") return "";
  if (typeof value === "number") return 0;
  if (typeof value === "boolean") return false;
  if (Array.isArray(value)) return [];
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, emptyLike(child)]));
  }
  return "";
}

type ValueEditorProps = {
  value: EditorValue;
  label: string;
  path: PathPart[];
  onChange: (path: PathPart[], value: EditorValue) => void;
};

function ValueEditor({ value, label, path, onChange }: ValueEditorProps) {
  if (Array.isArray(value)) {
    const itemTemplate = value[0];
    return (
      <fieldset className="site-content-array">
        <legend>{label}</legend>
        {value.map((item, index) => (
          <div className="site-content-array-item" key={`${path.join(".")}-${index}`}>
            <ValueEditor
              value={item}
              label={`${labelForKey(label)} ${index + 1}`}
              path={[...path, index]}
              onChange={onChange}
            />
            {value.length > 1 && (
              <button
                className="text-button"
                type="button"
                onClick={() => onChange(path, value.filter((_, itemIndex) => itemIndex !== index))}
              >
                Remove
              </button>
            )}
          </div>
        ))}
        {itemTemplate !== undefined && value.length < 50 && (
          <button
            className="button button-ghost site-content-add"
            type="button"
            onClick={() => onChange(path, [...value, emptyLike(itemTemplate)])}
          >
            Add {labelForKey(label).toLowerCase()}
          </button>
        )}
      </fieldset>
    );
  }

  if (typeof value === "object" && value !== null) {
    return (
      <fieldset className="site-content-object">
        <legend>{label}</legend>
        <div className="site-content-fields">
          {Object.entries(value).map(([key, child]) => (
            <ValueEditor
              key={`${path.join(".")}-${key}`}
              value={child}
              label={labelForKey(key)}
              path={[...path, key]}
              onChange={onChange}
            />
          ))}
        </div>
      </fieldset>
    );
  }

  const inputId = `site-content-${path.map(String).join("-")}`;
  if (typeof value === "number") {
    return (
      <label className="site-content-field" htmlFor={inputId}>
        {label}
        <input
          id={inputId}
          type="number"
          min={0}
          step={1}
          value={value}
          onChange={(event) => onChange(path, Number(event.target.value))}
        />
      </label>
    );
  }
  if (typeof value === "boolean") {
    return (
      <label className="site-content-checkbox" htmlFor={inputId}>
        <input
          id={inputId}
          type="checkbox"
          checked={value}
          onChange={(event) => onChange(path, event.target.checked)}
        />
        {label}
      </label>
    );
  }

  const stringValue = value ?? "";
  if (path[path.length - 1] === "imageUrl") {
    return (
      <div className="site-content-field">
        <label htmlFor={inputId}>{label}</label>
        <input
          id={inputId}
          type="url"
          value={stringValue}
          onChange={(event) => onChange(path, event.target.value)}
        />
        <SiteImageUpload value={stringValue} onChange={(imageUrl) => onChange(path, imageUrl)} />
      </div>
    );
  }
  const isLong = stringValue.length > 90 || /text|lead|body|note|address/i.test(label);
  return (
    <label className="site-content-field" htmlFor={inputId}>
      {label}
      {isLong
        ? (
          <textarea
            id={inputId}
            rows={4}
            value={stringValue}
            onChange={(event) => onChange(path, event.target.value)}
          />
        )
        : (
          <input
            id={inputId}
            type="text"
            value={stringValue}
            onChange={(event) => onChange(path, event.target.value)}
          />
        )}
    </label>
  );
}

export default function SiteContentManager({
  initialContent,
  saved,
  error,
}: {
  initialContent: SiteContent;
  saved: boolean;
  error?: string;
}) {
  const [content, setContent] = useState(() => toEditorObject(toEditorValue(initialContent)));

  function update(path: PathPart[], value: EditorValue) {
    setContent((current) => toEditorObject(updateAtPath(current, path, value)));
  }

  return (
    <form action={saveSiteContent} className="site-content-manager">
      <input type="hidden" name="contentJson" value={JSON.stringify(content)} readOnly />
      {saved && <p className="account-notice" role="status">Website content saved and published.</p>}
      {error === "invalid" && <p className="account-notice account-notice-error" role="alert">Some fields are invalid. Review the content and try saving again.</p>}
      {error === "save" && <p className="account-notice account-notice-error" role="alert">The website content could not be saved.</p>}

      <details className="site-content-group" open>
        <summary>Business details</summary>
        <p>These details are shared across the public site.</p>
        <ValueEditor value={content.settings} label="Contact and brand" path={["settings"]} onChange={update} />
      </details>

      <details className="site-content-group" open>
        <summary>Home page</summary>
        <p>Edit the homepage hero, featured programs, and key sections.</p>
        <ValueEditor value={content.home} label="Home page content" path={["home"]} onChange={update} />
      </details>

      <details className="site-content-group">
        <summary>Page headings and introductions</summary>
        <p>Choose the public page copy that appears at the top of each section.</p>
        <ValueEditor value={content.pages} label="Pages" path={["pages"]} onChange={update} />
      </details>

      <details className="site-content-group">
        <summary>Membership prices</summary>
        <p>Prices are stored in NGN. No online payment is taken by the website.</p>
        <ValueEditor value={content.membershipPlans} label="Membership plans" path={["membershipPlans"]} onChange={update} />
      </details>

      <div className="site-content-actions">
        <button className="button button-primary" type="submit">Save and publish website content</button>
        <button
          className="button button-ghost"
          type="button"
          onClick={() => setContent(toEditorObject(toEditorValue(initialContent)))}
        >
          Discard unsaved edits
        </button>
      </div>
    </form>
  );
}
