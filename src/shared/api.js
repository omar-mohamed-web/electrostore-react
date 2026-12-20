// Every request to the PHP backend goes through this one function (JSON in, JSON out).
export async function api(path, body) {
  const options =
    body === undefined
      ? { credentials: "same-origin" }
      : {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        };
  try {
    const res = await fetch("api/" + path, options);
    return await res.json();
  } catch (e) {
    return { ok: false, code: "network", error: "Cannot reach the server. Is Apache/MySQL running?", fields: {} };
  }
}
