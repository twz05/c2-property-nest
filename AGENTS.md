<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Frontend architecture
- Keep the shared visual system in src/styles.css and existing site/UI components so marketplace, dashboard and admin pages stay consistent.
- Treat visual redesigns as presentation-only: preserve existing route URLs, queries, mutations, auth guards, membership rules and payment/notification integrations to avoid changing live behaviour.

- Scope reference-led homepage styling to `.reference-home` and dedicated semantic home tokens; keep account/admin typography and all behavioural modules unchanged so homepage styling cannot disrupt management tools.
- Keep homepage property ranking in a browser-safe pure selector with tests; reuse the marketplace query and listing cards to preserve publication visibility and sign-in behaviour.
