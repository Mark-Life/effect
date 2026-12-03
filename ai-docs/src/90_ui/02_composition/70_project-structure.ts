/**
 * @title Organizing an Effect UI app
 *
 * Folder layout, subpath imports, and where Commands and Layers live.
 */
import { Effect, Layer } from "effect"
import { FetchHttpClient } from "effect/http"
import { Router } from "effect/ui"
import { BrowserHost, BrowserRouter } from "effect/ui/html"
import { App } from "../fixtures/App.ts"
import { AppRoute } from "../fixtures/routes.ts"

// The fixtures are laid out as `src/` would be in a real app:
//
//   App.ts                    root component; imports the pages
//   routes.ts                 AppRoute, apart from App.ts so pages can link
//   domain/Note.ts            Schemas, errors, pure functions, Query.Tags
//   services/Notes.ts         one service and its Layers per file
//   queries/GetNote.ts        one Query per file (ListNotes, SearchNotes…)
//   components/NoteEditor.ts  a component and the Commands it runs
//   kit/Listbox.ts            headless or slotted parts; imports no app code
//   pages/                    one file per route, folders mirror the URL
//     NotesIndex.ts           /
//     notes/NotePage.ts       /notes/:id (a param segment gets no folder)
//     search/SearchPage.ts    /search
//   server/NotesApi.ts        the JSON API the Notes service calls
//
// What a file defines decides its top-level folder, and those folders are
// the same in every app, so the first path segment says what kind of file it
// is. There are no feature folders and no `shared/`. An `HttpApi` that a
// service and the server both import is a Schema, so it goes in `domain/`.
//
// Every folder starts flat. Make a subfolder only once a folder is hard to
// scan, and only for a group of several files. A file that fits no group
// stays at the folder's root. A subfolder only sorts files of one kind, so it
// never sits beside the kind folders (`nav/components/`) and never contains
// one (`components/nav/services/`).
//
// Each folder is grouped on its own terms, so the names in one don't have to
// match the names in another:
//
//   domain/      the main type in the group: domain/orders/Order.ts, OrderLine.ts
//   services/    the backend or API the services call: services/payments/
//   queries/     the service the queries read: queries/orders/GetOrder.ts reads Orders
//   components/  the part of the screen they draw, usually its main
//                component: components/nav/Nav.ts
//   pages/       the URL
//
// A name is lower-case and copies something the app already names: a type,
// a service, an API, a component or a URL segment. It is never a team, a
// workflow or a catch-all (`shared`, `common`, `misc`, `utils`).
//
// Imports point one way:
//
//   domain ← services ← queries ← components ← pages ← App.ts, entries
//
// `domain/` imports only `domain/` and packages. `kit/` imports no app
// code, and components and pages can import it. `server/` imports `domain`
// and `services`. Only `App.ts` imports pages.
//
// One subpath import in the app's package.json covers every folder:
//
//   "imports": { "#*": "./src/*.ts" }
//
// Node, TypeScript, Vite and Vitest all read `imports` with no other config,
// so a server entry still runs under plain `node`, and a new subfolder needs
// no edit. Inside its own top-level folder a file imports relatively, with
// the `.ts` extension. Anything outside it goes through `#` with no
// extension: `#domain/Note`, `#queries/GetNote`, `#components/nav/Nav`,
// `#routes`. Root files (`App.ts`, `routes.ts`, entries) import relatively.
//
// Commands live in the file of the component that runs them; there is no
// `commands/` folder. When two components need the same write, they share
// the service method and each keeps its own Command. Queries get their own
// folder because components and pages both read them.
//
// A component provides the domain Layers it needs in its own file with
// `Component.provide`: its Commands, its queries and the services they
// capture. The plain name (`NotePage`) is the provided component, which
// parents and entries use; `NotePageNoDeps` is the bare one, for tests. A
// component that needs no domain Layers has only the plain name. A stateful
// service, such as a session or a sync engine, is provided by the component
// that owns its lifetime, usually the root.

// An entry module sits beside these folders (`main.ts`, `server.ts`, the
// tests). It defines no components and provides platform Layers only: the
// Router, the HTTP client, logging. The server and a whole-app test swap the
// HTTP client, never the domain services.
const Main = Layer.suspend(() => BrowserHost.mount(App, Router.props(AppRoute), document.getElementById("app")!)).pipe(
  Layer.provide([BrowserRouter.layer({ routes: AppRoute }), FetchHttpClient.layer])
)

Layer.launch(Main).pipe(Effect.runFork)
