<script lang="ts">
	import { resolve } from "$app/paths";
	import { buttonVariants } from "$lib/components/ui/button";
</script>

<svelte:head>
	<title>Privacy Policy | TablatureDB</title>
	<meta
		name="description"
		content="Learn what information TablatureDB collects, how it is used, and the choices available to you."
	/>
</svelte:head>

<div class="flex min-h-dvh flex-col bg-[#0a0a0a] font-mono">
	<header class="border-b border-[#292929]">
		<nav class="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
			<a
				href={resolve("/")}
				class="whitespace-nowrap text-lg font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:text-2xl"
			>
				TABLATURE<span class="text-primary">DB</span>
			</a>
			<a href={resolve("/")} class={buttonVariants({ variant: "ghost" })}>Home</a>
		</nav>
	</header>

	<main class="mx-auto w-full max-w-4xl flex-1 px-6 py-12 sm:py-16 lg:px-10">
		<p class="text-sm uppercase tracking-widest text-primary">Last updated: November 30, 2026</p>
		<h1 class="mt-3 text-3xl uppercase tracking-wider sm:text-4xl">Privacy policy</h1>
		<p class="mt-6 font-sans leading-7 text-white/70">
			TablatureDB helps you save and organize tablature links and related song information. This
			policy explains what information we collect, how we use it, and the choices you have.
		</p>

		<div class="mt-10 space-y-10 font-sans leading-7 text-white/70">
			<section>
				<h2 class="font-mono text-lg uppercase tracking-wider text-foreground">
					Information we collect
				</h2>
				<ul class="mt-3 list-disc space-y-2 pl-6">
					<li>
						<strong class="text-foreground">Account information:</strong> your name, email address, and
						profile image if provided by your sign-in provider.
					</li>
					<li>
						<strong class="text-foreground">Sign-in and session information:</strong> account records
						needed to authenticate you, plus session details such as IP address and browser information.
						If you use Google or GitHub sign-in, we store the provider account details and authentication
						tokens needed to link and authenticate that account.
					</li>
					<li>
						<strong class="text-foreground">Your library:</strong> song titles, artists, tablature links,
						instruments, tunings, and favorites that you save.
					</li>
					<li>
						<strong class="text-foreground">Diagnostics:</strong> technical information about errors and
						performance. We use Sentry, which is configured to collect sampled session replays to help
						us diagnose issues. Replay is configured to mask text and form inputs and block media.
					</li>
				</ul>
			</section>

			<section>
				<h2 class="font-mono text-lg uppercase tracking-wider text-foreground">
					How we use information
				</h2>
				<p class="mt-3">
					We use this information to provide and secure your account, save and display your library,
					send account-related emails such as verification and password reset messages, and maintain
					and improve TablatureDB.
				</p>
			</section>

			<section>
				<h2 class="font-mono text-lg uppercase tracking-wider text-foreground">
					Service providers and sharing
				</h2>
				<p class="mt-3">
					We use service providers to operate TablatureDB: Railway for application hosting, Neon for
					database hosting, Resend for account emails, and Sentry for diagnostics. If you choose
					Google or GitHub sign-in, those providers also process information under their own privacy
					policies. We do not sell personal information. We may disclose information when required
					by law or when reasonably necessary to protect the service and its users.
				</p>
			</section>

			<section>
				<h2 class="font-mono text-lg uppercase tracking-wider text-foreground">
					Cookies and session data
				</h2>
				<p class="mt-3">
					We use cookies to keep you signed in and to remember certain interface preferences, such
					as the sidebar state. Blocking cookies may prevent some account features from working.
				</p>
			</section>

			<section>
				<h2 class="font-mono text-lg uppercase tracking-wider text-foreground">
					Retention and account deletion
				</h2>
				<p class="mt-3">
					We keep account and library information while your account is active. You can request
					account deletion from Account Settings. After you confirm the request through the email we
					send, your TablatureDB account and associated library records are deleted. Copies may
					remain temporarily in backups or service-provider logs according to their retention
					practices.
				</p>
			</section>

			<section>
				<h2 class="font-mono text-lg uppercase tracking-wider text-foreground">
					Your choices and security
				</h2>
				<p class="mt-3">
					You can update your email address and password in Account Settings and request account
					deletion there. We use authentication controls and established infrastructure providers to
					help protect account information. No online service can guarantee absolute security.
				</p>
			</section>

			<section>
				<h2 class="font-mono text-lg uppercase tracking-wider text-foreground">Contact</h2>
				<p class="mt-3">
					For privacy questions or requests, email
					<a class="text-primary underline underline-offset-4" href="mailto:support@corymhayes.com">
						support@corymhayes.com
					</a>.
				</p>
			</section>
		</div>
	</main>

	<footer class="mt-auto border-t border-[#292929]">
		<div
			class="mx-auto flex h-20 max-h-20 max-w-7xl flex-col items-center justify-center gap-2 px-6 sm:flex-row sm:justify-between sm:gap-4 lg:px-10"
		>
			<a
				href={resolve("/")}
				class="whitespace-nowrap text-md font-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
			>
				TABLATURE<span class="text-primary">DB</span>
			</a>
			<div class="flex items-center gap-5 text-sm text-[#a3a3a3]">
				<span class="uppercase">&copy; 2026 tablaturedb</span>
			</div>
		</div>
	</footer>
</div>
