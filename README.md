# SRE Night Shift

A browser-based interactive Kubernetes learning path and incident-response simulator built with React, TypeScript, Vite, Tailwind CSS, and Framer Motion.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. Build and preview with `npm run build` and `npm run preview`.

## Learn and practice

Start with the architecture map, then explore the foundation topics using their simulations, notes, and knowledge checks. Chapter 1 is available without an account; sign in to access CKA chapter 2 and later lessons. The sign-in / account button opens the learning dashboard, where you can sign in to sync progress across devices. Without sign-in, progress stays in this browser and can be removed by clearing site data.

Choose **Explore the study path** for one unified, chapter-by-chapter CKA study path that combines foundation, operator, incident-response, and administrator topics. Lessons and progress checks are shared, so each topic has one canonical explanation and record. The dashboard also shows reviewed incidents and the verified terminal exercise, and tracks completed incident runs, guided runs, runs where an independent hint was revealed, and incorrect diagnosis submissions; unfinished runs are not counted. The path recommends the first unchecked topic in chapter order, and Next/Previous follow that path. Choosing a topic outside the path switches back to the full topic index. These records show activity, not certification or proof of mastery. The weekly challenge rotates through the existing incident library each Monday (UTC), and can be replayed without deadlines or streaks.

Pages and lessons use bookmarkable hash URLs, which work on static hosting without server-side routing. Browser Back and Forward navigate between pages, lessons, incident scenarios, and practice modes. Incident investigation steps and lab changes are temporary; reloading a link starts that exercise again.

Open **Explore the topic index** on any course lesson to browse chapters and nested subtopics or search concepts. Next and previous follow that chapter order. The learning path includes original walkthroughs covering cluster setup, namespaces, service discovery, storage, configuration, StatefulSets, the API, RBAC, security, and terminology alongside the existing simulations. The DNS and storage labs model specific examples, not real infrastructure; their assumptions are shown in the lesson. These lessons cover topics also found in Nigel Poulton's *The Kubernetes Book*, without reproducing the book. Consult the [Kubernetes documentation](https://kubernetes.io/docs/) for current, version-specific guidance.

The terminology lesson includes a searchable glossary, a Deployment-to-Pod explanation, and matching Deployment and Service manifests. The three common Service exposure types are compared with complete examples; LoadBalancer and NodePort access depend on the cluster's networking setup.

The CKA study path brings every course topic together in chapter order, including walkthroughs on kubeadm, cluster maintenance and interfaces, workloads, scheduling, networking, storage, and troubleshooting. It also includes focused container-image build and blue/green/canary examples that align with CKAD competencies; these additions do not make this a complete CKAD course. These are illustrative lessons, not complete exam preparation: the CKA is performance-based, and the terminal here supports only a limited simulated exercise. Consult the [official CKA domains and competencies](https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/) and current version-specific documentation; use real-cluster practice separately when possible.

Each topic's field notes include an optional real-cluster practice guide with prerequisites, steps, and checks, plus a link to the free Killercoda CKA playground. Killercoda requires its own sign-in; free sessions last up to one hour, and the environment and its data are deleted when the session ends or the tab closes. The playground may not meet every exercise's prerequisites. The website does not execute or verify these commands. Use isolated disposable infrastructure, confirm your context, replace placeholders, and review resource cleanup and host operations before running them. The guides are starting points, not proof of exam readiness.

Incident exercises and the simulated terminal lab also link to the playground. Their simulated scenarios are not automatically created in it; work done there is separate and is not checked or recorded by this website.

The dashboard's CKA skill map groups the published competencies by exam domain and links each one to related lessons. A link is a starting point, not a claim that the lesson covers every practical task. The multiple-schedulers lesson under Scheduling explains why workloads might use different node preferences, compares an illustrative spread-versus-pack choice, and shows a Pending Pod when its named scheduler is unavailable.

Cluster administration includes separate static Pod, upgrade and etcd snapshot exercises. They model a kubelet mirror, a blocked drain and point-in-time recovery, not real cluster changes or a complete recovery runbook. Workload lessons include LimitRange admission and a comparison of DaemonSets, Jobs and CronJobs. Storage includes static PV/PVC matching. The NetworkPolicy, Gateway, RBAC, and ConfigMap lessons include editable configuration examples; their stated assumptions matter, and real clusters need separate verification.

The Priority Classes lesson under Scheduling compares queue order, preemption policies, grace periods, best-effort PodDisruptionBudget handling, and Pod-template priority resolution. Its replay loops automatically unless paused or reduced motion is enabled; it is a simplified simulation, not a scheduler.

Each topic includes an interactive example tailored to its concept. Change settings and compare outcomes, including in the DNS, storage, RBAC, scheduling, and rollout labs. The Deployment lesson includes replica self-healing, a controllable rolling-update/rollback simulation, a selectable YAML-to-resource guide, and a Service selector experiment, with a copyable manifest and kubectl workflow in its field notes. Guided “Try it” tasks explain a specific interaction and report when the example goal is reached; they do not prove mastery. The Pod lesson keeps its containers, shared resources, and controls together. These examples are simplified and do not change a real cluster. Automatic animation is disabled when the operating system requests reduced motion.

The architecture page offers an isometric cluster experiment alongside the original workflow map. In its simplified outage example, existing Service traffic may continue when the API is unreachable only if the data plane retains usable configuration and the selected backends are usable. The angle control changes the illustration; it is not a real cluster or a full 3D environment.

The Services lesson includes a traffic experiment: adjust incoming demand, estimated capacity, and Pod readiness or labels. Its equal-distribution, fixed-capacity calculation is an illustration, not a benchmark, measured cluster traffic, or a guarantee of how Kubernetes forwards connections. Its visual guide also explores Pod replacement, selector matching and readiness, EndpointSlices, Service access types, and a selectable YAML-to-network breakdown; the field notes include a matching manifest and inspection workflow.

The Service types and Gateway examples show the selected request path; the namespace, scheduling, StatefulSet, operator, security, and terminology examples show their own state changes. The Helm/Kustomize preview is an abbreviated manifest, not an applied resource.

The request journey lets learners compare a non-matching route with a Service that has no Ready backend. The probe example pauses at a failed startup or readiness check for comparison; real failure thresholds and restart policies also matter. The topology example uses three Pod slots per node and includes failed domains in its simplified skew calculation, so it is not a full Kubernetes scheduler.

In incident practice, investigate simulated evidence, diagnose the cause, and review a recovery action. Guided mode includes prompts; independent mode hides the incident title and detailed summary until diagnosis, and offers **Reveal hint**. The first incident models a recovery and verification; the others review an action without applying or verifying it. Related lessons link to incidents where available. All cluster commands are simulated; no real cluster or credentials are used.

Includes 13 scenarios: OOMKilled, ImagePullBackOff, DNS failure, node memory and disk pressure, readiness/liveness probe failures, unreachable service, bad ingress, maxed HPA, expired TLS, stuck rollout, and Helm upgrade failure.

The simulated terminal lab is available from the architecture introduction and the Services lesson. Type `help` to see the supported commands, investigate the Service selector, correct it, and inspect the Service again to verify its endpoint. This is a fixed browser-only exercise, not a real cluster or a general-purpose terminal; lab state resets when you leave or reset it.

## Account sign-in and progress sync

Chapter 1 and practice exercises work without an account. Later lessons require sign-in, so the site owner must configure Google and GitHub sign-in before learners can access them:

1. Create a Supabase project and run [`supabase/migrations/20261213000000_user_learning_progress.sql`](./supabase/migrations/20261213000000_user_learning_progress.sql) in its SQL editor. The table uses row-level security so a signed-in learner can only read or change their own progress.
2. In the Supabase Authentication provider settings, enable Google and GitHub and add each provider's client credentials. Configure each OAuth application with the callback URL shown by Supabase.
3. In Supabase's URL settings, set the site URL to your deployed app base URL, including `/k8s-incident-simulator/`. Add allowed redirect patterns for that base path (for example, `https://<owner>.github.io/k8s-incident-simulator/**`) and `http://localhost:5173/**` for local work. The app uses the current page URL for the OAuth return.
4. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase project. For GitHub Pages, add these two public values under the repository's **Settings → Secrets and variables → Actions → Variables**; the Pages workflow passes them to Vite at build time.
5. Build and deploy the app. The account panel appears on the learning dashboard. Existing browser progress is combined with the account's progress on sign-in; progress is cached under a separate browser key for each account.

The anon key is intended for browser use and is protected by the database policies. Never put a Supabase service-role key or OAuth client secret in the frontend or repository. Provider credentials and the Supabase project are managed outside this repository.

The lesson gate is a client-side navigation restriction, not a security boundary: the static JavaScript bundle contains all lesson content. Protecting the content against direct retrieval requires an authenticated backend.

## Icon attribution

Architecture icons are from the [Kubernetes Icons Set](https://github.com/kubernetes/community/tree/a620d469b204a55912856084eae1f92a299b4852/icons), used under the Apache License 2.0. The [license text](public/licenses/kubernetes-icons-APACHE-2.0.txt) is included in the published build. Kubernetes trademarks are subject to the upstream project's trademark guidelines.
