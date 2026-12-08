import { describe, expect, it } from "vitest";
import { brazilPhoneVariants } from "../src/lib/normalize";
import { contactFieldValues, contactMatches } from "../src/lib/kommo";
import type { KommoContact } from "../src/lib/kommo-types";

describe("celular com e sem 9º dígito", () => {
  it("gera a forma sem o 9 para celular com 9 dígitos", () => {
    expect(brazilPhoneVariants("(99) 99144-6547")).toEqual(["+5599991446547", "+559991446547"]);
  });

  it("gera a forma com o 9 para celular que veio sem ele", () => {
    expect(brazilPhoneVariants("+55 99 9144-6547")).toEqual(["+559991446547", "+5599991446547"]);
  });

  it("não mexe em telefone fixo", () => {
    expect(brazilPhoneVariants("(41) 3333-4444")).toEqual(["+554133334444"]);
  });

  it("reconhece o contato do WhatsApp gravado sem o 9", () => {
    const contact: KommoContact = {
      id: 1,
      name: "Ferdinan",
      custom_fields_values: [{ field_code: "PHONE", values: [{ value: "+55 99 9144-6547", enum_code: "MOB" }] }],
    };
    expect(contactMatches(contact, brazilPhoneVariants("+5599991446547"))).toBe(true);
  });

  it("mantém telefones e e-mails que o contato já tem e acrescenta as duas formas", () => {
    const existing: KommoContact = {
      id: 1,
      name: "Ferdinan",
      custom_fields_values: [
        { field_code: "PHONE", values: [{ value: "+5511912345678", enum_code: "WORK", enum_id: 10 }] },
        { field_code: "EMAIL", values: [{ value: "a@b.com", enum_code: "WORK" }] },
      ],
    };
    const fields = contactFieldValues("+5599991446547", "A@B.com", existing);
    expect(fields).toEqual([
      {
        field_code: "PHONE",
        values: [
          { value: "+5511912345678", enum_code: "WORK" },
          { value: "+5599991446547", enum_code: "MOB" },
          { value: "+559991446547", enum_code: "MOB" },
        ],
      },
      { field_code: "EMAIL", values: [{ value: "a@b.com", enum_code: "WORK" }] },
    ]);
  });

  it("não duplica a forma que o contato já tem", () => {
    const existing: KommoContact = {
      id: 1,
      name: "Ferdinan",
      custom_fields_values: [{ field_code: "PHONE", values: [{ value: "+55 99 9144-6547", enum_code: "MOB" }] }],
    };
    const [phones] = contactFieldValues("+5599991446547", undefined, existing);
    expect(phones.values.map((item) => item.value)).toEqual(["+55 99 9144-6547", "+5599991446547"]);
  });
});
