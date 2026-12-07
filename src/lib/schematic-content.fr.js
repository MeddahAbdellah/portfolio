// The French translation of the career schematic, rendered at /fr/.
// The English source (schematic-content.js) stays the source of truth, and the chat agent reads it in
// every language. This file mirrors it exactly: same markup, classes, ids and anchors, same needs and
// proofs in the same order, so links, wires and the chat behave the same in both languages. Only the
// words change. src/lib/schematic-context.test.js checks that the two stay aligned.

/** Title block, board frame, case files and footer. The board itself is drawn by board.js. */
export const SCHEMATIC_HTML = `<header class="band head" id="top">
  <div class="wrap hg">
    <div>
      <h1>Abdallah</h1>
      <p class="lede">Ingénieur logiciel chez Sanofi et fondateur d’Alethio, après des systèmes embarqués, la santé numérique chez Padoa et l’analyse énergétique chez Citron. Basé près de Paris, je travaille en français et en anglais. Choisissez ce que vous recrutez et suivez le fil jusqu’au travail qui le prouve.</p>
    </div>
    <div class="tb">
      <dl>
        <div><dt>Plan</dt><dd>Schéma de carrière</dd></div>
        <div><dt>Préparé pour</dt><dd>Équipes de recrutement</dd></div>
        <div><dt>Révision</dt><dd>Novembre 2026</dd></div>
      </dl>
      <div class="lg">
        <p>Chaque chiffre indique comment je le connais</p>
        <div class="tags"><span class="tag m">mesuré ou réel</span><span class="tag b">test à l’aveugle</span><span class="tag o">observé</span><span class="tag e">estimation</span><span class="tag a">mon évaluation</span></div>
      </div>
      <div class="ct"><span>Contact</span><a href="https://github.com/MeddahAbdellah" target="_blank" rel="noreferrer">GitHub</a><a href="https://www.linkedin.com/in/meddahabdallah/" target="_blank" rel="noreferrer">LinkedIn</a><a href="/cv_meddah_abdallah.pdf" target="_blank">CV (PDF)</a><a href="tel:+33769238622">07 69 23 86 22</a></div>
      <div class="ln"><span>Langue</span><a href="/" hreflang="en" lang="en">English</a><a href="/fr/" hreflang="fr" lang="fr" aria-current="page">Français</a></div>
      <div class="ln"><span>Écrits</span><a href="/articles/" hreflang="en" lang="en">Articles</a><a href="/articles/invisible-maze/" hreflang="en" lang="en">The Invisible Maze</a></div>
    </div>
  </div>
</header>

<main>
<section class="band bb" aria-label="Les besoins de recrutement reliés aux postes qui les démontrent">
  <div class="board" id="board">
    <div class="needs" id="needs">
      <h2 id="needs-h">Pour quel besoin recrutez-vous ?</h2>
      <div class="menu" id="menu" role="radiogroup" aria-labelledby="needs-h"></div>
    </div>
    <div class="comps" id="comps">
      <h2>Où cela se voit</h2>
      <p class="tracing" id="trace" aria-hidden="true"></p>
    </div>
    <svg class="wires" id="wires" aria-hidden="true"></svg>
    <p class="sr" id="live" aria-live="polite"></p>
  </div>
</section>

<section class="band co" id="sanofi" aria-labelledby="h-sanofi">
  <div class="wrap">
    <header class="coh"><h2 id="h-sanofi">Sanofi</h2><p>Ingénieur logiciel en IA générative et intelligence documentaire, aujourd’hui. Une entreprise pharmaceutique réglementée où sept équipes travaillaient sur des outils pour les documents réglementaires.</p></header>

    <article class="st" id="s-opportunity">
      <h3>Des documents qui prenaient six mois méritaient d’être accélérés, et Claude ouvrait la voie</h3>
      <div class="two">
        <div class="txt">
          <p><b>L’opportunité.</b> Certains documents réglementaires demandaient environ six mois de production, et les terminer plus tôt pouvait valoir des millions d’euros par jour.</p>
          <p><b>Ce qui bloquait.</b> Un éditeur peu intuitif où les utilisateurs configuraient des blocs d’IA à la main, et une architecture d’IA faite de prompts complexes et de recherche documentaire, conçue autour des limites de modèles plus anciens.</p>
          <p><b>Faire entrer Claude.</b> J’ai travaillé avec les équipes plateforme et juridique pour rendre Claude disponible chez Sanofi. Ses capacités répondaient précisément à ces limites : gestion du contexte, complexité de la recherche documentaire et prompts à rallonge.</p>
        </div>
        <div class="figrow col">
          <div><span class="fv">6 mois</span><span class="fl">environ le temps de production de certains documents réglementaires</span></div>
          <div><span class="fv">Des M€ par jour</span><span class="fl">valeur potentielle d’une livraison plus rapide <span class="tag e">estimation</span></span></div>
        </div>
      </div>
    </article>

    <article class="st" id="s-agent">
      <h3>Un agent partagé qui ne peut pas écrire librement a fait passer les utilisateurs actifs de 22 à 3 000 en un mois</h3>
      <div class="two">
        <div class="txt">
          <p><b>Le pari.</b> La plateforme disposait déjà de capacités et d’outils typés. J’étais convaincu que les modèles récents pouvaient prendre en charge une plus grande part de l’orchestration avec des outils adaptés : exposer ces capacités à un agent pouvait remplacer une bonne partie du développement de fonctionnalités.</p>
          <p><b>L’objection.</b> Les responsables produit craignaient qu’un agent rédige librement des documents de conformité, en dehors du processus imposé. Expliquer l’architecture ne changeait pas l’image qu’ils en avaient.</p>
          <p><b>Aller voir les utilisateurs.</b> J’ai demandé au produit de me mettre en relation avec des utilisateurs, pour tester ma propre hypothèse : soit l’agent résout un vrai problème, soit j’apprends ce que le produit avait compris et que j’avais manqué. Les utilisateurs peinaient à configurer les blocs d’IA servant à la génération, les configuraient souvent mal, et se heurtaient à des frictions qui les empêchaient d’aller au bout. J’ai documenté tout cela, identifié les personnes influentes côté métier et produit les plus proches des utilisateurs, et rencontré chaque équipe produit séparément avant de m’engager sur une conception commune.</p>
          <p><b>L’architecture.</b> Une bibliothèque d’agent configurable que chaque équipe documentaire intègre de son côté. Toutes les équipes disposent des mêmes capacités de lecture, et l’écriture libre est désactivée. Chaque équipe construit ses propres outils de génération de documents, qui appliquent ses exigences de conformité. Les demandes que l’agent ne peut pas traiter sont journalisées, pour que les équipes voient quel outil construire ensuite.</p>
          <p><b>La preuve.</b> Un POC avec un mode par type de document et ses restrictions de génération, derrière un feature flag pour que les parties prenantes l’essaient elles-mêmes. Elles ont apprécié les informations qu’elles pouvaient obtenir via l’agent, la fin de la configuration manuelle des blocs d’IA et la baisse des frictions. L’utiliser a rendu l’architecture évidente, et elles l’ont validée.</p>
          <p><b>Ce qui a changé.</b> Les utilisateurs actifs sont passés de 22 à 3 000 en un mois. L’agent était la seule nouvelle fonctionnalité et il est devenu le parcours le plus utilisé ; les anciennes fonctionnalités restaient disponibles, mais les utilisateurs y allaient rarement et n’y restaient pas longtemps. Le projet est passé de sept équipes à quatre, une consolidation vers une seule étant en cours, et les personnes ont été réaffectées à d’autres projets. Il reste beaucoup à construire, et garder les personnes qui créent de la valeur permet à l’entreprise de livrer davantage.</p>
        </div>
        <div class="figs">
          <figure aria-label="L’agent partagé n’atteint un document qu’à travers les outils de l’équipe et le processus de génération existant">
            <figcaption class="fh">Comment un document de conformité est rédigé</figcaption>
            <div class="cw">
              <ol class="chain">
                <li><span class="node">Utilisateur</span><span class="edge">demande dans le chat</span></li>
                <li><span class="node">Bibliothèque d’agent partagée</span><span class="edge">choisit un mode</span></li>
                <li><span class="node">Mode du type de document</span><span class="edge">expose les outils de l’équipe</span></li>
                <li><span class="node">Outils de génération de l’équipe</span><span class="edge">appellent</span></li>
                <li><span class="node k">Processus de génération existant</span><span class="edge">produit</span></li>
                <li><span class="node">Document de conformité</span></li>
              </ol>
              <div class="noway" aria-hidden="true"><span>pas d’écriture libre</span></div>
            </div>
            <p class="cap">Toutes les équipes partagent la lecture de l’agent ; les outils de chaque équipe décident de ce qui est écrit. Les demandes qu’aucun outil ne sait traiter sont journalisées comme le prochain outil à construire.</p>
          </figure>
          <figure>
            <figcaption class="fh">Utilisateurs actifs</figcaption>
            <div class="rows">
              <div class="row"><span class="rl">Avant l’agent</span><span class="track"><span class="fill" style="width:0.73%"></span></span><span class="rv">22</span></div>
              <div class="row"><span class="rl">Un mois plus tard</span><span class="track"><span class="fill" style="width:100%"></span></span><span class="rv">3 000</span></div>
            </div>
            <p class="cap"><span class="tag m">mesuré</span>Google Analytics. L’agent était la seule nouvelle fonctionnalité ce mois-là.</p>
          </figure>
          <figure>
            <figcaption class="fh">Équipes sur le projet</figcaption>
            <div class="tm">
              <div><div class="blk"><i></i><i></i><i></i><i></i></div><span>4 équipes restent, vers une seule à terme</span></div>
              <div><div class="blk out"><i></i><i></i><i></i></div><span>Les membres de 3 équipes ont rejoint d’autres projets</span></div>
            </div>
            <p class="cap">Sept équipes sont devenues quatre. Personne n’a été licencié.</p>
          </figure>
        </div>
      </div>
    </article>

    <article class="st" id="s-infra">
      <h3>Une plateforme documentaire pour sept équipes, livrée selon les règles de l’équipe sécurité</h3>
      <figure class="dur">
        <figcaption class="fh">Se conformer a coûté des semaines. Se battre d’abord aurait coûté des mois.</figcaption>
        <div class="durg">
          <div class="dr"><span class="dl">AWS, mon premier choix</span><span class="dt"><i class="seg" style="width:1.7%"></i><i class="seg tail" style="left:1.7%;width:.8%"></i></span><span class="dv"><b>2–3 jours</b><span class="tag e">estimation</span></span></div>
          <div class="dr"><span class="dl">OpenShift, comme exigé</span><span class="dt"><i class="seg" style="width:17.5%"></i><i class="seg tail" style="left:17.5%;width:5.8%"></i></span><span class="dv"><b>3–4 semaines</b><span class="tag m">réel</span></span></div>
          <div class="dr"><span class="dl">Escalader, puis OpenShift quand même</span><span class="dt"><i class="seg ar" style="width:75%"></i><i class="seg" style="left:75%;width:17.5%"></i><i class="seg tail" style="left:92.5%;width:5.8%"></i></span><span class="dv"><b>environ 3 mois</b>, puis <span class="nw">3–4 semaines</span><span class="tag e">estimation</span></span></div>
          <div class="ax"><span></span><span class="tk"><i style="left:0">0</i><i class="mid" style="left:25%">1 mois</i><i style="left:50%">2 mois</i><i class="mid" style="left:75%">3 mois</i><i style="left:100%">4 mois</i></span><span></span></div>
        </div>
        <p class="cap">Les barres pleines vont jusqu’au bas de chaque fourchette, la partie plus claire jusqu’au haut. Les hachures représentent le temps passé en escalade.</p>
      </figure>
      <div class="two">
        <div class="txt">
          <p><b>Le choix.</b> J’ai comparé des compléments Microsoft Word à ONLYOFFICE et choisi ONLYOFFICE pour la maîtrise de l’interface, de la mise en forme des documents et de l’extensibilité. La mise en forme comptait : des équipes dédiées sont responsables du formatage des documents réglementaires.</p>
          <p><b>Le débat sur l’hébergement.</b> Je voulais AWS, où l’infrastructure existait déjà ; j’estimais le travail à deux ou trois jours. Les équipes sécurité et plateforme exigeaient OpenShift, où elles avaient établi et contrôlaient les standards de sécurité qu’elles voulaient voir respectés par toutes les équipes. Là, mes droits étaient restreints, l’avancement dépendait des e-mails et des interventions d’autres équipes, et Argo CD n’était pas disponible pour un déploiement automatisé que d’autres pourraient reproduire. J’ai défendu ma position auprès des équipes, y compris du responsable de l’architecture OpenShift : plus d’effort maintenant, plus de maintenance ensuite. Elles ont maintenu leur position. Escalader aurait pu prendre trois mois selon mon estimation et se serait probablement terminé de la même façon, alors j’ai accepté l’exigence et investi plutôt dans la continuité.</p>
        </div>
        <div class="txt">
          <p><b>Ce que j’ai construit.</b> Une infrastructure multi-tenant sécurisée sur OpenShift ; des transactions au niveau du document pour faire face à l’instabilité de l’API et aux opérations concurrentes ; une édition collaborative qui garde les documents cohérents ; la compatibilité avec Microsoft Word ; et un package interne réutilisable couvrant les interfaces, les routes, la configuration du stockage et les opérations sur les documents. J’ai documenté chaque fonctionnalité et maintenu le package au fil de l’adoption, jusqu’à ce que les sept équipes le partagent.</p>
          <p><b>Ce que j’ai laissé derrière moi.</b> Un runbook écrit pendant le déploiement, pour que l’équipe suivante puisse le reproduire sans redécouvrir le processus :</p>
          <ul class="rb">
            <li>La procédure de déploiement et de redéploiement</li>
            <li>Les dépendances et les restrictions d’accès</li>
            <li>Qui contacter à chaque étape</li>
            <li>Les e-mails et les demandes qui font avancer chaque étape</li>
            <li>Les délais d’attente, les goulets d’étranglement et les difficultés opérationnelles</li>
          </ul>
          <p><b>Sous le capot.</b> Diagnostic d’OOMKill, politiques Pod Security Admission, terminaison TLS et certificats d’autorité de certification personnalisés.</p>
        </div>
      </div>
    </article>
  </div>
</section>

<section class="band co navy" id="alethio" aria-labelledby="h-alethio">
  <div class="wrap">
    <header class="coh"><h2 id="h-alethio">Alethio</h2><p>Fondateur et seul ingénieur, aujourd’hui. Un assistant de diagnostic par IA pour les techniciens d’engins de chantier et de travaux publics, testé sur le terrain chez Kiloutou. <a href="https://alethio.fr">alethio.fr</a></p></header>

    <article class="st" id="s-kiloutou">
      <h3>Ce que j’ai vu chez Kiloutou a rendu les conseils de l’agent applicables sur le terrain</h3>
      <div class="two">
        <div class="txt">
          <p><b>Le problème.</b> Alethio recommandait des mesures électriques techniquement valables mais difficiles à réaliser en pratique : les techniciens devaient localiser des broches précises, trouver des fils dans de gros faisceaux et se procurer du matériel de mesure.</p>
          <p><b>Ce que j’ai vu.</b> Pendant les tests terrain chez Kiloutou, les techniciens avaient souvent sous la main des machines identiques en état de marche et des pièces de rechange.</p>
          <p><b>Le changement.</b> J’ai modifié le prompt système de l’agent pour proposer d’abord, quand c’est approprié, des alternatives pratiques : le remplacement sûr d’un composant, et la comparaison avec une machine qui fonctionne. Un petit changement technique, fondé sur une bien meilleure compréhension de l’environnement des utilisateurs.</p>
          <p><b>Ce que je peux affirmer.</b> Les deux chiffres ont été mesurés après le changement. Ce n’était pas une expérience contrôlée, donc je n’affirme pas que le prompt seul en est la cause.</p>
        </div>
        <div>
          <div class="figrow">
            <div><span class="fv">−50 %</span><span class="fl">de messages pour arriver à une réparation</span></div>
            <div><span class="fv">+5</span><span class="fl">machines réparées par technicien chaque mois</span></div>
          </div>
          <p class="cap"><span class="tag m">mesuré, sans test contrôlé</span></p>
          <div class="ba">
            <div><p class="bal">Conseil avant</p><p>Une mesure électrique précise : trouver la broche, trouver le fil dans le faisceau, sortir le multimètre.</p></div>
            <div><p class="bal">Conseil après, quand c’est approprié</p><p>Le remplacement sûr d’un composant, ou une comparaison avec une machine identique qui fonctionne.</p></div>
          </div>
        </div>
      </div>
    </article>

    <article class="st" id="s-tracing">
      <h3>Un outil de traçage a répondu juste à 100 questions sur 100 portant sur des schémas, en test à l’aveugle</h3>
      <div class="two">
        <div class="txt">
          <p><b>Le problème.</b> Les schémas d’engins de chantier sont grands et complexes, et les modèles ont du mal à les lire directement.</p>
          <p><b>L’outil.</b> J’ai construit une capacité de traçage que l’agent d’Alethio utilise pour interpréter ces schémas. Pour moi, c’est l’exemple type d’extension des capacités d’un modèle par un outil spécialisé.</p>
          <p><b>Les limites.</b> Le résultat vaut pour ce jeu de test. Vérifier les réponses à la main est lent, ce qui en a limité la taille, et j’aimerais en mener un plus grand.</p>
          <p><b>Face aux clients.</b> Quand des prospects demandent si ChatGPT ou Claude pourraient remplacer Alethio, je choisis des schémas où la comparaison a pris les modèles généralistes en défaut et je montre la réponse d’Alethio sur le même schéma. Cela rend la valeur concrète, et un prospect a déclaré son intention d’acheter.</p>
        </div>
        <figure class="seq">
          <figcaption class="fh">Le déroulé du test à l’aveugle</figcaption>
          <ol>
            <li><b>50</b> schémas complexes, choisis au hasard</li>
            <li><b>100</b> questions à leur sujet</li>
            <li>Alethio, ChatGPT et Claude répondent à chaque question. L’agent d’Alethio a été écrit avant le test et n’a pas été ajusté dessus.</li>
            <li>Une page de revue que j’ai construite avec Claude Code affiche chaque schéma et les réponses, en masquant quel système a donné laquelle</li>
            <li>Je vérifie chaque réponse sur le schéma et je choisis la bonne</li>
          </ol>
          <p class="res"><span class="big">100 / 100</span><span class="rt">Alethio avait juste à chaque fois, et sa réponse était celle que j’ai choisie. <span class="tag b">test à l’aveugle</span></span></p>
        </figure>
      </div>
    </article>

    <article class="st" id="s-camera">
      <h3>Le guidage par caméra reste peu coûteux parce que le modèle cher ne regarde que lorsqu’il le faut</h3>
      <figure class="lanes" aria-label="Au cours d’une session, le VLM analyse deux fois, SAM 3.1 suit en continu et JEV vérifie souvent, en signalant le moment où une nouvelle analyse est nécessaire">
        <figcaption class="fh">Une session de guidage, de gauche à droite</figcaption>
        <div class="lgrid" style="--f:58%">
          <span class="ll">VLM<small>comprend</small></span>
          <span class="lt"><i class="scan" style="left:0;width:12%"><b>scan</b></i><i class="scan" style="left:60%;width:12%"><b>nouveau scan</b></i></span>
          <span class="ll">SAM 3.1<small>suit</small></span>
          <span class="lt"><i class="trk" style="left:12%;right:0"></i></span>
          <span class="ll">JEV<small>surveille</small></span>
          <span class="lt"><i class="tks" style="left:12%;right:0"></i><i class="flag" style="left:58%"></i></span>
          <span class="ll">Technicien<small>suit les consignes</small></span>
          <span class="lt"><i class="ps" style="left:58%;width:14%"><b>pause</b></i></span>
        </div>
        <p class="cap">Sur la ligne pointillée, JEV signale un changement, l’agent demande au technicien de faire une pause, et le VLM jette un nouveau regard. Une esquisse du déroulé, pas des données mesurées.</p>
      </figure>
      <div class="cols3">
        <div><h3>Le VLM comprend</h3><p>Il produit l’interprétation visuelle initiale, la carte ou le chemin, et analyse de nouveau si besoin. C’est l’étape coûteuse.</p></div>
        <div><h3>SAM 3.1 suit</h3><p>Il suit le masque pertinent dans la vidéo entre deux analyses.</p></div>
        <div><h3>JEV surveille</h3><p>Il inspecte la vidéo plus souvent et aide à décider quand l’agent doit demander au technicien de faire une pause pour une nouvelle analyse du VLM.</p></div>
      </div>
      <p class="res2">Cette fonctionnalité aide les techniciens à suivre des instructions avec la caméra de leur téléphone. Comme le modèle coûteux ne regarde que lorsqu’il le faut, elle fonctionne à très faible coût tout en gardant une qualité élevée.<span class="tag a">mon évaluation</span></p>
    </article>
  </div>
</section>

<section class="band co" id="padoa" aria-labelledby="h-padoa">
  <div class="wrap">
    <header class="coh"><h2 id="h-padoa">Padoa</h2><p>Ingénieur full-stack pendant trois ans, puis de retour en freelance. Un logiciel de santé utilisé par des médecins, développé par environ 200 développeurs organisés en squads avec des designers mais sans product managers : les développeurs portaient les besoins, les fonctionnalités et les tickets.</p></header>
    <p class="sub">De retour en freelance</p>
    <article class="st" id="s-sign">
      <h3>La signature électronique pour cinq millions d’utilisateurs, avec 15 000 signatures le jour du lancement</h3>
      <div class="two">
        <div class="txt">
          <p><b>Le besoin.</b> Des documents de santé au travail jusque-là signés sur papier devaient passer à une signature électronique traçable. Les règles variaient selon le type de document : qui peut signer, qui peut signer pour quelqu’un d’autre, et si le médecin, le salarié ou les deux doivent signer.</p>
          <p><b>L’organisation.</b> J’ai travaillé les exigences avec les designers, le management, les développeurs et les parties prenantes métier, rédigé les tickets, réparti le travail entre sous-squads, estimé le tout, et séparé ce qui devait sortir de ce qui pouvait attendre.</p>
          <p><b>La réalisation.</b> Les API d’abord. Les règles métier isolées dans des fonctions pures et largement testées unitairement, les plus critiques revues directement avec le produit. Un périmètre minimal pour la validation métier, des itérations sur les exigences mal comprises, les mauvaises interprétations et les bugs, puis la validation métier avant la production.</p>
          <p><b>Ensuite.</b> La deuxième phase est sortie avec la même méthode et a été déployée avec succès.</p>
        </div>
        <div>
          <div class="figrow">
            <div><span class="fv">5 millions</span><span class="fl">d’utilisateurs concernés</span></div>
            <div><span class="fv">15 000</span><span class="fl">signatures le jour du lancement <span class="tag m">réel</span></span></div>
          </div>
          <p class="fh" style="margin-top:28px">Préparation du lancement</p>
          <ul class="rb">
            <li>Logs et alertes sur chaque service exposé</li>
            <li>Tableaux de bord Kibana pour les appels d’API, les signatures et l’activité client</li>
            <li>Équipe support formée, avec des procédures d’escalade</li>
            <li>Des ingénieurs d’astreinte tôt le matin pour l’ouverture du service</li>
            <li>Toute l’équipe d’astreinte le jour du lancement, nouvelles fonctionnalités en pause</li>
          </ul>
        </div>
      </div>
    </article>
    <div class="mini">
      <article class="ms" id="s-mv3"><h3>Une migration Manifest V3 par étapes sur toute la flotte de Chromebooks</h3><p>La flotte s’authentifiait dans le système de Padoa via une extension de navigateur construite sur Manifest V2, en cours d’abandon : une migration ratée pouvait casser l’authentification des appareils partout. Je l’ai migrée vers V3, j’ai découpé la flotte en groupes de déploiement, validé le premier groupe avant d’étendre, et mené toute la migration moi-même.</p></article>
    </div>
    <p class="sub">Ingénieur full-stack, trois ans</p>
    <div class="mini m3">
      <article class="ms" id="s-waiting"><h3>Une salle d’attente virtuelle, parce qu’un médecin avait désactivé la téléconsultation</h3><p>Pendant le COVID, j’ai travaillé avec des médecins et des équipes externes, dont Doctolib, sur la téléconsultation. Lors d’une visite terrain, j’ai vu un médecin la désactiver : les appels entrants le dérangeaient trop, alors les assistants renvoyaient les patients vers le téléphone. J’ai introduit une salle d’attente virtuelle qui teste d’abord la caméra, le micro et la connexion du patient, puis remplace l’appel qui sonne par un compteur discret des patients en attente. Les médecins commencent quand ils sont prêts, sans assistant dans la boucle.</p></article>
      <article class="ms" id="s-measure"><h3>Des mesures sans quitter le cabinet</h3><p>Lors d’une autre visite, des médecins quittaient leur cabinet pour prendre des mesures sur un ordinateur partagé relié aux appareils médicaux, en se connectant et se déconnectant à chaque fois. Ils avaient bricolé un contournement au lieu de signaler le problème. J’ai séparé l’application de mesure de l’application clinique : les médecins demandent les mesures à distance, les assistants les prennent via une interface dédiée et ne voient que ce qui a été demandé, et les médecins gardent leur parcours habituel.</p></article>
      <article class="ms" id="s-chromebook"><h3>Des iPads aux Chromebooks moins chers, sans abandonner les iPads</h3><p>Padoa voulait des Chromebooks moins chers et une seule PWA au lieu d’une application iPad native séparée, mais le fournisseur vidéo ne pouvait pas proposer les fonctions caméra dans la PWA sur iPad. J’ai écrit un plugin natif en Objective-C, un langage dans lequel je ne m’étais pas spécialisé, qui affiche la vidéo nativement et synchronise sa position, sa taille et sa visibilité avec l’interface web par des événements : elle semble intégrée, chat compris.</p></article>
    </div>
  </div>
</section>

<section class="band co" id="open-source" aria-labelledby="h-open-source">
  <div class="wrap">
    <header class="coh"><h2 id="h-open-source">Contributions open source</h2><p>Toutes deux réalisées chez Padoa, quand le produit demandait plus que ce que ses frameworks offraient.</p></header>
    <div class="mini m2">
      <article class="ms" id="s-angular"><h3>Des redirections asynchrones dans le routeur d’Angular, parce que Padoa en avait besoin</h3><p>L’application de Padoa avait besoin de redirections de routes qui attendent un traitement asynchrone, et le routeur d’Angular ne le permettait pas : une redirection devait être décidée de façon synchrone. Plutôt que de contourner le framework, j’ai ajouté les redirections asynchrones à Angular lui-même, par une contribution au framework, pour que toutes les applications Angular puissent s’en servir.</p></article>
      <article class="ms" id="s-ble"><h3>Travailler avec l’équipe Chrome sur le Bluetooth des appareils médicaux</h3><p>Les API expérimentales Bluetooth Low Energy de Chromium n’étaient pas assez stables pour les appareils médicaux connectés de Padoa, notamment autour des annonces de serveur BLE. J’ai étudié le comportement du navigateur, travaillé directement avec l’équipe Chrome et contribué à Chromium pour aider à résoudre le problème.</p></article>
    </div>
  </div>
</section>

<section class="band co" id="citron" aria-labelledby="h-citron">
  <div class="wrap">
    <header class="coh"><h2 id="h-citron">Citron</h2><p>Tech lead de 23 développeurs, frontend et backend, pendant un an et demi. Un logiciel qui analysait la consommation d’électricité et recommandait des économies d’énergie, à partir de capteurs déployés en France.</p></header>
    <article class="st" id="s-ingest">
      <h3>Un seul pipeline d’ingestion pour des capteurs de nombreux fournisseurs</h3>
      <div class="two">
        <div class="txt">
          <p>Des capteurs de différents fournisseurs produisaient des données différentes qu’il fallait collecter, traiter, normaliser et stocker au même endroit.</p>
          <p>J’ai construit des connecteurs propres à chaque fournisseur, mis en place une ingestion basée sur RabbitMQ avec un routage vers le bon connecteur de traitement, utilisé des files d’attente de lettres mortes pour attraper les échecs de traitement, et stocké les données normalisées dans ClickHouse pour l’analyse.</p>
          <p>J’étais responsable de l’ingestion et de l’intégration du stockage, pas de l’administration de ClickHouse elle-même.</p>
        </div>
        <figure aria-label="Les données des capteurs passent par les connecteurs fournisseurs et RabbitMQ vers les connecteurs de traitement et ClickHouse, les échecs partant dans une file d’attente de lettres mortes">
          <figcaption class="fh">Comment les données des capteurs arrivent dans ClickHouse</figcaption>
          <div class="cw cz">
            <ol class="chain">
              <li><span class="node">Capteurs, plusieurs fournisseurs</span><span class="edge">collectés par</span></li>
              <li><span class="node">Connecteurs fournisseurs</span><span class="edge">publient vers</span></li>
              <li><span class="node">Ingestion RabbitMQ</span><span class="edge">route vers</span></li>
              <li><span class="node">Connecteurs de traitement</span><span class="edge">normalisent dans</span></li>
              <li><span class="node k">ClickHouse</span></li>
            </ol>
            <div class="dlq">File de lettres mortes<small>en cas d’échec du traitement</small></div>
          </div>
        </figure>
      </div>
    </article>
    <article class="st" id="s-team">
      <h3>Des standards qui se diffusent dans une équipe de 23 personnes</h3>
      <div class="two">
        <div class="txt">
          <p>Le défi était de garder des standards d’ingénierie cohérents et de diffuser les bonnes pratiques dans une grande équipe. Je me suis attaché à ce que les développeurs comprennent comment leurs technologies fonctionnent en profondeur, pas seulement leurs API.</p>
        </div>
        <ul class="rb">
          <li>Des Architecture Decision Records (ADR)</li>
          <li>Une ownership du code, avec des développeurs référents sur des pratiques et des domaines techniques</li>
          <li>Des linters et des vérifications automatiques pour faire respecter les standards</li>
          <li>Des formations avancées sur TypeScript, Angular et Redux</li>
        </ul>
      </div>
    </article>
  </div>
</section>

<section class="band co" aria-label="ENGIE et systèmes embarqués">
  <div class="wrap pairg">
    <div id="engie">
      <header class="coh"><h2>ENGIE</h2><p>Ingénieur full-stack senior, trois mois.</p></header>
      <article class="ms" id="s-engie"><h3>J’ai quitté un poste qui demandait un junior, et j’en ai recommandé un</h3><p>J’ai été recruté comme ingénieur full-stack senior après un processus d’entretiens de niveau senior. Une fois en poste, j’ai constaté que l’équipe avait besoin d’un développeur frontend junior. Mon coût était sans rapport avec la valeur que le poste demandait, alors je suis parti et j’ai recommandé un développeur frontend junior qui lui correspondait mieux.</p></article>
    </div>
    <div id="embedded">
      <header class="coh"><h2>Systèmes embarqués</h2><p>Ingénieur logiciel embarqué pendant deux ans, sur plusieurs missions.</p></header>
      <article class="ms" id="s-embedded"><h3>Là où j’ai appris comment le code tourne vraiment</h3><p>J’ai conçu des logiciels embarqués autour de vrais besoins produit, et sur une mission j’ai repéré un besoin et imaginé de moi-même une architecture en réseau maillé pour y répondre. Ces années m’ont donné tout ce qui se trouve sous l’application : portes logiques, architecture des processeurs, instructions machine, assembleur et gestion de la mémoire, et la façon dont des runtimes comme V8 et le logiciel natif finissent par s’exécuter sur le matériel.</p></article>
    </div>
  </div>
</section>
</main>

<footer class="band foot">
  <div class="wrap">
    <p class="last">Dans chaque poste, l’habitude est la même : vérifier que le besoin résout le vrai problème, construire la solution, et porter son déploiement et son adoption. Je code depuis 2009 et j’écris du code de production depuis 2019. Aujourd’hui, je dirige surtout Claude Code comme je dirigeais une équipe chez Citron, et je garde pour moi l’architecture et ses effets à long terme.</p>
    <div class="fr"><p><b>Abdallah</b>, près de Paris. Ingénieur logiciel chez Sanofi, fondateur d’<a href="https://alethio.fr">Alethio</a>.</p><p><a href="#top">Retour au schéma</a></p></div>
  </div>
</footer>
`;

/** Enclosures on the board: [group id, name, note]. */
export const ENCLOSURES = [['now','Aujourd’hui','Sanofi et Alethio, en parallèle'],['before','Avant','du plus récent au plus ancien']];

/** Roles on the board. g: enclosure, t: title, y: tenure, r: role, s: summary, a: anchor of the case file. */
export const ROLES = [
{id:'sanofi',g:'now',t:'Sanofi',y:'aujourd’hui',r:'Ingénieur logiciel, IA générative et intelligence documentaire',s:'A fait entrer Claude, construit la plateforme documentaire partagée et l’agent. De 22 à 3 000 utilisateurs actifs en un mois.',a:'sanofi'},
{id:'alethio',g:'now',t:'Alethio',y:'aujourd’hui',r:'Fondateur et seul ingénieur',s:'Diagnostic par IA pour les techniciens d’engins de chantier, façonné par des tests terrain chez Kiloutou.',a:'alethio'},
{id:'padoa',g:'before',t:'Padoa',y:'3 ans + freelance',r:'Ingénieur full-stack, puis freelance',s:'Visites terrain chez des médecins, des contributions à Chromium et à Angular, la signature électronique pour cinq millions d’utilisateurs.',a:'padoa'},
{id:'engie',g:'before',t:'ENGIE',y:'3 mois',r:'Ingénieur full-stack senior',s:'Parti au bout de trois mois en recommandant un junior qui correspondait mieux au poste.',a:'engie'},
{id:'citron',g:'before',t:'Citron',y:'1 an et demi',r:'Tech lead, 23 développeurs',s:'A dirigé une équipe qui analysait la consommation d’énergie à partir de capteurs déployés en France.',a:'citron'},
{id:'embedded',g:'before',t:'Systèmes embarqués',y:'2 ans',r:'Ingénieur logiciel embarqué',s:'Réseau maillé, assembleur et mémoire : comment le code tourne vraiment sur le matériel.',a:'embedded'}];

/** Need groups, in menu order. */
export const NEED_GROUPS = ['Rôles','Clients et terrain','Organisations','Ingénierie'];

/** Words the board script writes itself. */
export const BOARD_TEXT = {colon:' : ',one:'poste mis en évidence',other:'postes mis en évidence'};

/**
 * Hiring needs. g: index into NEED_GROUPS, n: label, p: proofs keyed by role id.
 * Each proof is [title, html, evidence class, evidence label, anchor of the case it comes from].
 */
export const NEEDS = [
{id:'end-to-end',g:0,n:'Forward deployed, de bout en bout',p:{
 sanofi:[['Découvrir, prototyper, faire adopter','J’ai observé les utilisateurs et rencontré chaque équipe produit avant de m’engager sur une conception, livré un POC derrière un feature flag, et vu les utilisateurs actifs passer de <mark>22 à 3 000</mark> en un mois.','m','mesuré','s-agent']],
 alethio:[['Test terrain, petit changement','Les tests chez Kiloutou ont montré que les techniciens avaient sous la main des machines qui fonctionnent et des pièces de rechange, alors j’ai fait en sorte que l’agent s’en serve. Ensuite, les conversations ont demandé <mark>moitié moins de messages</mark> pour arriver à une réparation.','m','mesuré, sans test contrôlé','s-kiloutou']],
 padoa:[['Repérer le contournement que personne ne signalait','Lors d’une visite terrain, j’ai vu un médecin désactiver la téléconsultation parce que les appels le dérangeaient trop. J’ai conçu une salle d’attente virtuelle pour que les médecins prennent les patients quand ils sont prêts.','','','s-waiting']]}},
{id:'ai-engineer',g:0,n:'Ingénieur IA appliquée',p:{
 sanofi:[['Un agent arrivé en production','Une bibliothèque d’agent partagée, qui n’écrit qu’à travers les outils de génération de chaque équipe, a fait passer les utilisateurs actifs de <mark>22 à 3 000</mark> en un mois.','m','mesuré','s-agent'],['Claude dans une entreprise réglementée','J’ai travaillé avec les équipes plateforme et juridique pour rendre Claude disponible chez Sanofi, afin de remplacer des contournements de prompts et de recherche documentaire conçus pour des modèles plus anciens.','','','s-opportunity']],
 alethio:[['Un outil qui étend le modèle','Les grands schémas d’engins de chantier sont difficiles à lire pour les modèles, alors j’ai construit pour l’agent un outil de traçage : <mark>100 sur 100</mark> juste lors d’un test à l’aveugle qui faisait aussi passer ChatGPT et Claude.','b','test à l’aveugle','s-tracing'],['Des modèles assemblés pour le coût','Le guidage par caméra n’appelle le VLM coûteux que lorsque la scène demande un nouveau regard, SAM 3.1 suivant et JEV surveillant entre-temps.','a','mon évaluation','s-camera']]}},
{id:'solutions',g:0,n:'Architecte solutions',p:{
 sanofi:[['Concevoir dans les règles du client','La sécurité exigeait OpenShift, pas AWS. J’ai défendu le coût, puis livré sur leur plateforme en <mark>3–4 semaines</mark>, avec un runbook pour l’équipe suivante.','m','réel','s-infra'],['Une architecture qui inspire confiance','Le produit craignait un agent rédigeant librement des documents de conformité. La lecture est partagée, l’écriture passe par les outils de chaque équipe, et un POC derrière un feature flag a obtenu leur validation.','','','s-agent']],
 alethio:[['Face aux prospects','Quand des prospects demandent si ChatGPT ou Claude pourraient remplacer Alethio, je leur montre où les modèles généralistes se sont trompés sur les mêmes schémas. Un prospect a déclaré son intention d’acheter.','','','s-tracing']],
 padoa:[['Travailler entre entreprises','J’ai travaillé directement avec l’équipe Chrome sur le Bluetooth des appareils médicaux, et contribué à Chromium.','','','s-ble']],
 citron:[['Plusieurs fournisseurs, un seul pipeline','Les capteurs de plusieurs fournisseurs produisaient chacun des données différentes. J’ai construit un seul pipeline pour les réunir : un connecteur par fournisseur, un routage RabbitMQ vers le bon connecteur de traitement, des files d’attente de lettres mortes pour les échecs, et des données normalisées dans ClickHouse.','','','s-ingest']]}},
{id:'founding',g:0,n:'Ingénieur fondateur',p:{
 alethio:[['Fondateur et seul ingénieur','Des tests terrain chez Kiloutou, un changement de prompt fondé sur ce que j’ai vu, et des conversations qui ont ensuite demandé <mark>moitié moins de messages</mark> pour arriver à une réparation.','m','mesuré, sans test contrôlé','s-kiloutou'],['Le construire et le vendre','J’ai construit moi-même l’outil de traçage, le guidage par caméra et les démos pour les prospects. Un prospect a déclaré son intention d’acheter.','','','s-tracing']],
 padoa:[['Porter le besoin','Les squads n’avaient pas de product managers : les développeurs portaient les besoins, les fonctionnalités et les tickets. J’ai observé les médecins au travail et corrigé ce qu’ils avaient cessé de signaler.','','','s-measure']],
 embedded:[['Repérer le besoin','Sur une mission, j’ai repéré un besoin produit et conçu de moi-même une architecture en réseau maillé pour y répondre.','','','s-embedded']]}},
{id:'full-stack',g:0,n:'Ingénieur full-stack',p:{
 sanofi:[['Une plateforme documentaire, de bout en bout','J’ai choisi ONLYOFFICE plutôt que des compléments Word, puis intégré l’édition collaborative, la compatibilité Word et des transactions au niveau du document dans un package qu’utilisent les sept équipes.','','','s-infra']],
 padoa:[['Trois ans de travail produit','Une salle d’attente virtuelle et des mesures à distance nées de visites terrain, et un plugin vidéo natif qui a gardé les iPads opérationnels à côté d’une PWA.','','','s-waiting'],['La signature pour cinq millions d’utilisateurs','Les API d’abord, les règles métier dans des fonctions pures testées, et un lancement à <mark>15 000 signatures</mark> le premier jour.','m','réel','s-sign']],
 citron:[['Frontend et backend','Tech lead sur les deux, et auteur du pipeline d’ingestion des capteurs : connecteurs fournisseurs, routage RabbitMQ, stockage ClickHouse.','','','s-ingest']]}},
{id:'field',g:1,n:'Découverte terrain',p:{
 sanofi:[['Aller voir les utilisateurs','Les utilisateurs peinaient à configurer les blocs d’IA, se trompaient souvent et calaient avant d’avoir généré quoi que ce soit. Le voir a justifié l’agent.','o','observé','s-agent']],
 alethio:[['Ce que les techniciens ont vraiment sous la main','Chez Kiloutou, les techniciens avaient souvent des machines identiques qui fonctionnent et des pièces de rechange : quand c’est approprié, l’agent propose désormais des remplacements sûrs et des comparaisons avant des mesures difficiles d’accès.','','','s-kiloutou']],
 padoa:[['Regarder le médecin, pas le ticket','Un médecin avait désactivé la téléconsultation parce que les appels entrants le dérangeaient trop. La salle d’attente virtuelle vérifie d’abord l’équipement du patient et affiche discrètement qui attend.','','','s-waiting'],['Le contournement que personne ne signalait','Les médecins se déplaçaient jusqu’à un ordinateur partagé pour prendre des mesures, en se connectant et se déconnectant à chaque fois. Désormais, ils demandent une mesure et un assistant la prend.','','','s-measure']]}},
{id:'adoption',g:1,n:'Faire adopter',p:{
 sanofi:[['De 22 à 3 000 utilisateurs actifs en un mois','L’agent a supprimé la configuration manuelle des blocs d’IA, il est devenu le parcours le plus utilisé, et les anciens parcours se sont tus.','m','mesuré','s-agent']],
 alethio:[['Des conversations plus courtes, plus de réparations','Après le changement venu du terrain, les conversations ont demandé <mark>50 % de messages en moins</mark> pour arriver à une réparation, et chaque technicien a réparé cinq machines de plus par mois.','m','mesuré, sans test contrôlé','s-kiloutou']],
 padoa:[['15 000 signatures le jour du lancement','La signature électronique pour une base de cinq millions d’utilisateurs, lancée avec tableaux de bord, alertes, support formé et toute l’équipe d’astreinte.','m','réel','s-sign']]}},
{id:'value',g:1,n:'Valeur métier et coût',p:{
 sanofi:[['Des mois de travail, des millions par jour','Certains documents réglementaires demandaient environ six mois. Les terminer plus tôt pouvait valoir des millions d’euros par jour, ce qui justifiait de corriger l’éditeur et l’architecture d’IA.','e','estimation','s-opportunity']],
 alethio:[['Le modèle coûteux seulement quand il le faut','Dans le guidage par caméra, le suivi et une surveillance plus légère portent la vidéo : le VLM ne tourne que lorsque la scène demande un nouveau regard.','a','mon évaluation','s-camera']],
 padoa:[['Du matériel moins cher, les mêmes fonctions','Pour passer des iPads à des Chromebooks moins chers sur une seule PWA, j’ai écrit un plugin natif en Objective-C qui a gardé les appels vidéo fonctionnels sur les iPads existants.','','','s-chromebook']],
 engie:[['Je valais moins que mon coût','Recruté comme ingénieur senior, j’ai constaté que l’équipe avait besoin d’un développeur frontend junior. Je suis parti au bout de trois mois en recommandant quelqu’un qui correspondait au poste.','','','s-engie']]}},
{id:'politics',g:2,n:'Naviguer dans une grande entreprise',p:{
 sanofi:[['Choisir ses combats','Je voulais AWS ; les équipes sécurité et plateforme exigeaient OpenShift. J’ai défendu le coût, puis livré sur leur plateforme en <mark>3–4 semaines</mark> au lieu d’environ trois mois d’escalade estimés.','m','réel','s-infra'],['Laisser une démo qui marche gagner le débat','Le produit imaginait un agent rédigeant librement des documents de conformité, et expliquer n’y changeait rien. J’ai rencontré chaque équipe et laissé les parties prenantes essayer un POC derrière un feature flag. Elles l’ont validé.','','','s-agent']],
 padoa:[['Aligner métier, design et squads','Pour la signature électronique, j’ai travaillé les exigences avec le management, les designers et les parties prenantes métier, et fait revoir les règles critiques par le produit avant le lancement.','','','s-sign']]}},
{id:'compliance',g:2,n:'Conformité et réglementation',p:{
 sanofi:[['La lecture est partagée, l’écriture ne l’est pas','Chaque équipe dispose des capacités de lecture de l’agent ; l’écriture libre est désactivée. Chaque équipe construit ses propres outils de génération, qui appliquent ses exigences de conformité.','','','s-agent'],['Faire entrer Claude avec le juridique','J’ai travaillé avec les équipes plateforme et juridique pour rendre Claude disponible chez Sanofi.','','','s-opportunity']],
 padoa:[['Des règles de signature traçables','Qui signe, qui peut signer pour quelqu’un d’autre, et si le médecin, le salarié ou les deux doivent signer variaient selon le type de document. J’ai isolé ces règles dans des fonctions pures, largement testées, et je les ai revues avec le produit.','','','s-sign'],['Les assistants ne voient que ce qui est demandé','Les assistants prennent les mesures demandées par les médecins, sans accès au reste de l’examen médical.','','','s-measure']]}},
{id:'staff',g:2,n:'Ingénierie de niveau staff',p:{
 sanofi:[['Une plateforme pour sept équipes','J’ai choisi ONLYOFFICE plutôt que des compléments Word, je l’ai déployé en multi-tenant sur OpenShift avec des transactions au niveau du document, et packagé pour que les sept équipes construisent dessus.','','','s-infra'],['Une bibliothèque d’agent partagée','Une bibliothèque d’agent configurable que chaque équipe documentaire intègre de son côté, les demandes non prises en charge étant journalisées pour que les équipes sachent quel outil construire ensuite. Le projet est passé de <mark>sept équipes à quatre</mark>.','','','s-agent']],
 citron:[['Des standards qui se diffusent','J’ai introduit les Architecture Decision Records, une ownership du code avec des développeurs référents sur des pratiques, et des vérifications automatiques dans une équipe de 23 personnes.','','','s-team']]}},
{id:'leadership',g:2,n:'Leadership technique',p:{
 padoa:[['Cadrer, découper, livrer','Pour la signature électronique, j’ai rédigé les tickets, réparti le travail entre sous-squads, estimé le tout, et séparé ce qui devait sortir de ce qui pouvait attendre.','','','s-sign']],
 citron:[['Diriger 23 développeurs','Tech lead sur le frontend et le backend. J’ai introduit les ADR, une ownership du code avec des développeurs référents sur des pratiques et des domaines, ainsi que des linters et des vérifications automatiques pour faire respecter les standards.','','','s-team'],['Enseigner le mécanisme, pas l’API','J’ai animé des formations avancées sur TypeScript, Angular et Redux, centrées sur le fonctionnement interne des outils plutôt que sur la façon de les appeler.','','','s-team']]}},
{id:'beyond-the-model',g:3,n:'Ce que Claude ne sait pas faire seul',p:{
 sanofi:[['Retirer les anciens contournements','L’ancien système reposait sur des prompts complexes et une recherche documentaire conçus autour des limites de modèles plus anciens. Avec Claude et des outils typés, l’agent prend lui-même en charge une plus grande part de l’orchestration.','','','s-opportunity']],
 alethio:[['Donner un outil au modèle','Les schémas grands et complexes sont difficiles à lire directement pour les modèles. J’ai construit un outil de traçage pour l’agent : <mark>100 sur 100</mark> juste lors d’un test à l’aveugle.','b','test à l’aveugle','s-tracing'],['Assembler des modèles, une tâche chacun','Un VLM comprend la scène, SAM 3.1 suit le masque pertinent, et JEV surveille la vidéo et signale quand le technicien doit faire une pause pour un nouveau regard.','','','s-camera']]}},
{id:'evals',g:3,n:'Évaluations et preuves',p:{
 sanofi:[['L’attribution, pas la coïncidence','Pourquoi j’attribue les 3 000 utilisateurs actifs à l’agent : c’était la seule nouvelle fonctionnalité, elle est devenue le parcours le plus utilisé, et les anciens parcours se sont tus dans Google Analytics.','o','observé','s-agent']],
 alethio:[['Un test à l’aveugle','50 schémas tirés au hasard, 100 questions, trois systèmes. Une page de revue construite avec Claude Code masquait quel système avait répondu ; j’ai vérifié chaque réponse sur le schéma. Alethio a eu <mark>les 100</mark> justes.','b','test à l’aveugle','s-tracing'],['Dire ce que les données ne prouvent pas','Après le changement chez Kiloutou, les messages pour arriver à une réparation ont été divisés par deux et les réparations ont augmenté. Je rapporte les deux, et le fait que ce n’était pas une expérience contrôlée.','m','mesuré, sans test contrôlé','s-kiloutou']]}},
{id:'reliability',g:3,n:'Livrer de façon fiable, à l’échelle',p:{
 sanofi:[['Des transactions sur une API instable','Des transactions au niveau du document pour faire face à l’instabilité de l’API et aux opérations concurrentes, en gardant cohérentes les modifications collaboratives.','','','s-infra']],
 padoa:[['Le jour du lancement pour cinq millions d’utilisateurs','Logs et alertes, tableaux de bord Kibana, support formé avec des procédures d’escalade, astreinte tôt le matin, et nouvelles fonctionnalités en pause pour le lancement : <mark>15 000 signatures</mark> ce jour-là.','m','réel','s-sign'],['Une migration de flotte par étapes','Les Chromebooks s’authentifiaient via une extension Manifest V2 en voie d’abandon. Je l’ai migrée vers V3 et déployée groupe par groupe, en validant chacun avant d’étendre.','','','s-mv3']],
 citron:[['Une ingestion qui prévoit l’échec','Connecteurs propres à chaque fournisseur, routage RabbitMQ, files d’attente de lettres mortes pour les traitements en échec, et données normalisées dans ClickHouse.','','','s-ingest']]}},
{id:'low-level',g:3,n:'Ingénierie bas niveau',p:{
 padoa:[['Jusque dans Chromium','Les API expérimentales Bluetooth Low Energy de Chromium n’étaient pas assez stables pour les appareils médicaux de Padoa. J’ai enquêté, travaillé avec l’équipe Chrome et contribué à Chromium.','','','s-ble'],['De la vidéo native à côté d’une application web','Un plugin en Objective-C, une première pour moi, qui affiche la vidéo nativement, séparément de la PWA, et synchronise sa position, sa taille et sa visibilité par des événements.','','','s-chromebook']],
 embedded:[['Depuis les portes logiques','Deux ans de logiciel embarqué : architecture des processeurs, instructions machine, assembleur, gestion de la mémoire, et la façon dont des runtimes comme V8 tournent sur le matériel.','','','s-embedded'],['Un réseau maillé conçu par moi','J’ai repéré un besoin produit et conçu une architecture en réseau maillé pour y répondre, de ma propre initiative.','','','s-embedded']]}},
{id:'oss',g:3,n:'Contributions open source',p:{
 padoa:[['Des redirections asynchrones dans Angular','Padoa avait besoin de redirections de routes qui attendent un traitement asynchrone, et le routeur d’Angular n’en proposait pas : je les ai ajoutées à Angular par une contribution.','','','s-angular'],['Le Bluetooth dans Chromium','Les API expérimentales Bluetooth Low Energy de Chromium n’étaient pas assez stables pour les appareils médicaux de Padoa. J’ai travaillé avec l’équipe Chrome et contribué à Chromium.','','','s-ble']]}}];
