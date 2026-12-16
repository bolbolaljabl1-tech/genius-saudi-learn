Keep the first-visit splash state in localStorage at the main page entry, so navigation and refresh never replay it after the first arrival.
Keep official social follow links in the home page's bottom section rather than the fixed footer, so they remain prominent without obscuring navigation.
Persist locally completed activity counts at the existing student progress hook; keep the dashboard read-only and avoid extra network requests for immediate mobile loading.
Keep student access free at the main page entry; any future paid access must use one server-verified entitlement guard there so content gating cannot diverge across screens.
Use the shared AchievementCard for activity completion so student name, earned stars, total stars, and device sharing stay consistent.
Cancel delayed activity callbacks on unmount through useActivityDelay so leaving a round cannot award stars or interrupt another round.
Keep the home guide action in VideoHeader through StageSelection and pass its handler from Index, so the existing voice and support dialog remain connected without a duplicate floating guide.
Use VideoHeader's optional welcomeAudioSrc for a real welcome recording; render the audio control only when a source is supplied and stop media on unmount to avoid phantom playback.
Load external font stylesheets through a document-head link at the app entry, never CSS URL imports, so font loading does not depend on the CSS compiler.
Resolve home welcome media pointer URLs against the verified published Lovable origin and show an original-frame poster on playback failure, because the custom domain returns 404 for the managed asset endpoint.
Keep Letter Hive generation entirely client-side and inject only its instance ID, theme, and serialized question bank into the unchanged V1.2 template, because downloaded games must work offline and preserve the locked game logic.
Keep Knowledge Champions generation client-side with a self-contained HTML template, script-safe configuration, per-file storage keys, and the tested scoring function embedded verbatim, so offline play and point rules stay consistent without network services.