import type { CmsFormField } from "@/lib/api";

export type CustomFieldValues = Record<string, string | string[]>;

/**
 * Admin-added CMS form fields that a form does not send in its own payload
 * keys (client feedback 26/11, contact data). Returned twice:
 * - `notes`: "Label: value" lines, appended to the message for humans (as before);
 * - `values`: a structured {fieldKey: value} object sent as `fields`, which the
 *   backend saves on the inquiry and on the contact through the contact field
 *   dictionary (unknown keys are kept as extra contact attributes).
 */
export function collectCustomFields(
  form: FormData,
  fields: CmsFormField[] | undefined,
  known: string[],
): { notes: string[]; values: CustomFieldValues } {
  const notes: string[] = [];
  const values: CustomFieldValues = {};
  for (const f of fields ?? []) {
    if (f.fieldType === "content" || known.includes(f.name)) continue;
    const all = form
      .getAll(f.name)
      .map((v) => (typeof v === "string" ? v.trim() : ""))
      .filter(Boolean);
    if (!all.length) continue;
    values[f.name] = all.length > 1 ? all : all[0];
    notes.push(`${f.label}: ${all.join(", ")}`);
  }
  return { notes, values };
}

/** `fields` for a payload: undefined when there is nothing to send. */
export function customFieldsPayload(values: CustomFieldValues): CustomFieldValues | undefined {
  return Object.keys(values).length ? values : undefined;
}
