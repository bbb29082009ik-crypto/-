import { useState, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { JournalContext, validateEntries } from "../travel/useSaved";
import { createJournal } from "../travel/journalStore";

export default function JournalProvider({ uid, client, children }) {
  const { t } = useTranslation();
  const [store] = useState(() => createJournal(client, uid, validateEntries));
  const state = useSyncExternalStore(store.subscribe, store.snapshot);
  const { status, loaded } = state;
  if (!loaded) return (
    <main className="account">
      <p role="status">{t(status === "loadError" ? "cloud.loadError" : "common.loading")}</p>
      {status === "loadError" && <>
        <button className="place-button" onClick={store.sync}>{t("cloud.retry")}</button>
        <button className="account-link" onClick={() => client.auth.signOut({ scope: "local" })}>
          {t("account.logout")}
        </button>
      </>}
    </main>
  );
  return (
    <JournalContext.Provider value={{ ...state, store }}>
      {children}
      {status !== "ready" && (
        <aside className="sync-banner" role="status">
          {t("cloud." + status)}
          {(status === "error" || status === "loadError") && <button onClick={store.sync}>{t("cloud.retry")}</button>}
          {status === "conflict" && <>
            <button onClick={() => store.resolve("local")}>{t("cloud.mine")}</button>
            <button onClick={() => store.resolve("remote")}>{t("cloud.theirs")}</button>
          </>}
        </aside>
      )}
    </JournalContext.Provider>
  );
}
