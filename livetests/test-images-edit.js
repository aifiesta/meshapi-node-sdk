import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MeshAPI, MeshAPIApiError } from "meshapi-node-sdk";
import { BASE_URL, TOKEN, env } from "./config.js";

const client = new MeshAPI({ baseUrl: BASE_URL, token: TOKEN });

// Solid red 256x256 PNG, used when MESHAPI_IMAGE_EDIT_INPUT is not provided.
const RED_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAIAAADTED8xAAACAElEQVR42u3TQQ0AAAgDsSmZfynI4o0GmlTBJZdp4a1IgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAADKACBgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAHAAGAAMAAYAAwABgADgAEwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADIABVMAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwABgADAAGAAOAAcAAYAAwAAYAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMAAYAA4ABwABgADAAGAAMANcCAHAPPcJ02HMAAAAASUVORK5CYII=";

describe("image edit", () => {
  it("edits an image", async (t) => {
    const model = env("MESHAPI_IMAGE_EDIT_MODEL");
    if (!model) return t.skip("set MESHAPI_IMAGE_EDIT_MODEL to run the image-edit live test");
    const source = env("MESHAPI_IMAGE_EDIT_INPUT") ?? RED_PNG;

    let resp;
    try {
      resp = await client.images.edit({
        model,
        image: source,
        prompt: "Make the background a solid blue.",
        operation: "edit",
      });
    } catch (err) {
      if (
        err instanceof MeshAPIApiError &&
        [400, 501].includes(err.status) &&
        ["model_capability_not_supported", "not_implemented"].includes(err.errorCode)
      ) {
        return t.skip(`model does not support image edits: ${err.errorCode}`);
      }
      throw err;
    }

    assert.ok(resp.data?.length, "expected at least one edited image");
    const first = resp.data[0];
    assert.ok(first.url || first.b64_json, "edited image should have a url or b64_json");
  });
});
