/**
 * Capcut - Automation Script (Node.js V2)
 * ===============================================
 * Généré par SpyBox Automation Builder V2
 * Date: 2026-01-08 08:15:59
 * Tool Slug: capcut
 * Auth Type: traditional
 * Storage Types: cookies, localstorage
 *
 * Utilise Browserless.io + Puppeteer pour bypass Cloudflare
 */

import puppeteer from "puppeteer-core";
import { connect } from "puppeteer-real-browser";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

// Charger les variables d'environnement
dotenv.config();

// =============================================================
// CONFIGURATION
// =============================================================
const CONFIG = {
    // Browserless
    BROWSERLESS_TOKEN: process.env.BROWSERLESS_TOKEN,
    USE_BROWSERLESS: process.env.USE_BROWSERLESS === "true",

    // Proxy résidentiel
    PROXY_IP: "82.22.96.3",
    PROXY_PORT: "7711",
    PROXY_USER: "KC8CK0AVI8AEFD2S6XXV",
    PROXY_PASS: process.env.PROXY_PASS,

    // URLs
    AUTH_URL: "https://www.capcut.com/signup?redirect_url=https%3A%2F%2Fwww.capcut.com%2Fmy-edit&from_page=landing_page&enter_from=a1.b1.c1.0",
    POST_AUTH_URL_PREFIX: "https://www.capcut.com/my-edit?from_page=landing_page&start_tab=video",

    // Credentials
    EMAIL: process.env.TOOL_EMAIL,
    PASSWORD: process.env.TOOL_PASSWORD,

    // Database
    DB_HOST: "ec2-13-39-112-219.eu-west-3.compute.amazonaws.com",
    DB_PORT: 3306,
    DB_USER: "spybox_user_6p9Ae",
    DB_PASSWORD: process.env.DB_PASSWORD,
    DB_NAME: "spybox_database",
    DB_USER_ID: 101,

    // Cookie patterns
    COOKIE_PATTERNS: [
        //^ssid_ucp_v1$/i,
        /^ttwid$/i,
        /^uid_tt$/i,
        /^msToken$/i,
        /^sid_tt$/i,
        /^sessionid$/i,
        /^sessionid_ss$/i,
        /^sid_ucp_v1$/i,
    ],

    // LocalStorage patterns
    LOCALSTORAGE_PATTERNS: [
        /^msToken$/i,
        /^xmst$/i,
        /^__tea_cache_tokens_\d+$/i,
        /^__lvweb_user_status$/i,
        /^SLARDARwebmssdk$/i,
        /^SLARDARcc_web$/i,
    ],

    // Timeouts
    NAVIGATION_TIMEOUT: 60000,
    DEFAULT_TIMEOUT: 30000,

    // Debug
    SCREENSHOT_ON_ERROR: true,
};

// =============================================================
// HELPER FUNCTIONS
// =============================================================

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Trouve un élément en essayant plusieurs sélecteurs
 * Supporte les sélecteurs Playwright-style: :has-text(), text=, etc.
 */
async function findElement(page, selectors, timeout = 5000) {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeout) {
        for (const selector of selectors) {
            try {
                let element = null;
                
                // Sélecteur Playwright text= ou text=""
                if (selector.startsWith('text=')) {
                    const textMatch = selector.match(/^text=['"]?(.+?)['"]?$/);
                    if (textMatch) {
                        const searchText = textMatch[1];
                        const handle = await page.evaluateHandle((text) => {
                            const elements = [...document.querySelectorAll("button, a, span, div, p, label, input")];
                            return elements.find(el => el.textContent && el.textContent.includes(text)) || null;
                        }, searchText);
                        element = handle.asElement();
                        if (element) {
                            console.log(`✓ Élément trouvé par texte: ${searchText}`);
                            return element;
                        }
                    }
                }
                // Sélecteur Playwright :has-text()
                else if (selector.includes(":has-text(")) {
                    const match = selector.match(/^(.+?):has-text\(['"](.+?)['"]\)$/);
                    if (match) {
                        const [, baseSelector, searchText] = match;
                        const handle = await page.evaluateHandle((args) => {
                            const [sel, text] = args;
                            const elements = [...document.querySelectorAll(sel)];
                            return elements.find(el => el.textContent && el.textContent.includes(text)) || null;
                        }, [baseSelector, searchText]);
                        element = handle.asElement();
                        if (element) {
                            console.log(`✓ Élément trouvé: ${baseSelector} avec texte "${searchText}"`);
                            return element;
                        }
                    }
                }
                // Sélecteur CSS standard
                else {
                    element = await page.$(selector);
                    if (element) {
                        console.log(`✓ Élément trouvé: ${selector}`);
                        return element;
                    }
                }
            } catch (e) {
                // Log l'erreur pour debug
                console.log(`⚠️ Erreur sélecteur "${selector}": ${e.message}`);
            }
        }
        // Attendre un peu avant de réessayer
        await sleep(200);
    }
    console.log(`⚠️ Aucun élément trouvé après ${timeout}ms pour: ${selectors.join(", ")}`);
    return null;
}

/**
 * Prend une capture d'écran
 */
async function takeScreenshot(page, name) {
    try {
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const filename = `screenshot_${name}_${timestamp}.png`;
        await page.screenshot({ path: filename });
        console.log(`📸 Screenshot: ${filename}`);
        return filename;
    } catch (e) {
        console.warn(`Screenshot échoué: ${e.message}`);
        return null;
    }
}

// =============================================================
// CONNECTION FUNCTIONS
// =============================================================

/**
 * Connexion à Browserless.io (production)
 */
async function connectBrowserless() {
    console.log("☁️ Connexion à Browserless.io...");
    const proxyServer = `http://${CONFIG.PROXY_IP}:${CONFIG.PROXY_PORT}`;
    const wsUrl = `wss://production-sfo.browserless.io?token=${CONFIG.BROWSERLESS_TOKEN}&stealth=true&headless=false&--proxy-server=${encodeURIComponent(proxyServer)}`;

    const browser = await puppeteer.connect({
        browserWSEndpoint: wsUrl,
        defaultViewport: { width: 1920, height: 1080 },
    });

    const page = await browser.newPage();
    await page.authenticate({
        username: CONFIG.PROXY_USER,
        password: CONFIG.PROXY_PASS,
    });

    // Anti-detection
    await page.evaluateOnNewDocument(() => {
        Object.defineProperty(navigator, "webdriver", { get: () => undefined });
        window.chrome = { runtime: {} };
    });

    console.log("✅ Connecté à Browserless");
    return { browser, page };
}

/**
 * Connexion locale avec puppeteer-real-browser (dev/test)
 */
async function connectLocal() {
    console.log("🖥️ Connexion locale...");

    const args = [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        `--proxy-server=http://${CONFIG.PROXY_IP}:${CONFIG.PROXY_PORT}`,
    ];

    const connection = await connect({
        headless: false,
        turnstile: true,
        args,
        connectOption: {
            defaultViewport: { width: 1920, height: 1080 }
        },
        disableXvfb: true,
    });

    const { browser, page } = connection;

    await page.authenticate({
        username: CONFIG.PROXY_USER,
        password: CONFIG.PROXY_PASS,
    });

    console.log("✅ Connexion locale établie");
    return { browser, page };
}

// =============================================================
// EXTRACTION FUNCTIONS
// =============================================================

/**
 * Filtre et formate les cookies
 */
function filterCookies(cookies) {
    return cookies.filter(cookie =>
        CONFIG.COOKIE_PATTERNS.some(pattern => pattern.test(cookie.name))
    ).map(cookie => ({
        name: cookie.name,
        value: cookie.value,
        path: cookie.path,
        domain: cookie.domain,
        httpOnly: cookie.httpOnly || false,
        secure: cookie.secure || false,
        sameSite: cookie.sameSite || "Lax",
        ...(cookie.expires && cookie.expires !== -1
            ? { expiry: Math.floor(cookie.expires) }
            : {})
    }));
}

/**
 * Filtre le localStorage
 */
function filterLocalStorage(localStorage) {
    const filtered = [];
    for (const [key, value] of Object.entries(localStorage)) {
        if (CONFIG.LOCALSTORAGE_PATTERNS.some(pattern => pattern.test(key))) {
            filtered.push({ key, value });
        }
    }
    return filtered;
}

// =============================================================
// DATABASE FUNCTION
// =============================================================

/**
 * Met à jour les credentials dans la base de données
 */
async function updateDatabase(cookies, localStorage) {
    console.log("📊 Mise à jour base de données...");

    const connection = await mysql.createConnection({
        host: CONFIG.DB_HOST,
        port: CONFIG.DB_PORT,
        user: CONFIG.DB_USER,
        password: CONFIG.DB_PASSWORD,
        database: CONFIG.DB_NAME,
    });

    try {
        await connection.execute(
            `UPDATE credential
             SET cookies = ?, local_storages = ?, indexed_dbs = ?, updated_at = NOW()
             WHERE id = ?`,
            [JSON.stringify(cookies), JSON.stringify(localStorage), '[]', CONFIG.DB_USER_ID]
        );
        console.log(`✅ Credential ID ${CONFIG.DB_USER_ID} mis à jour`);
    } finally {
        await connection.end();
    }
}

// =============================================================
// AUTOMATION FUNCTION
// =============================================================

/**
 * Exécute l'automatisation complète
 */
async function runAutomation(browser, page) {
    if (!CONFIG.USE_BROWSERLESS) {
        await page.authenticate({
            username: CONFIG.PROXY_USER,
            password: CONFIG.PROXY_PASS,
        });
    }

    // Test proxy
    console.log("🔍 Test du proxy...");
    await page.goto("https://api.ipify.org?format=json", { waitUntil: "networkidle0", timeout: 30000 });
    const ipText = await page.evaluate(() => document.body.textContent);
    console.log(`✅ IP: ${ipText}`);

    // Navigation login
    console.log(`🔍 Navigation vers ${CONFIG.AUTH_URL}...`);
    await page.goto(CONFIG.AUTH_URL, { waitUntil: "domcontentloaded", timeout: CONFIG.NAVIGATION_TIMEOUT });
    await sleep(3000);
    console.log(`📍 Page chargée: ${page.url()}`);

    // =========================================================
    // Authentification traditionnelle
    // =========================================================
    console.log("Saisie de l\'email");
    const selectors_fill_email = ["input[name='signUsername']", "input[autocomplete='username']", "input[placeholder='Enter email']"];
    const element_fill_email = await findElement(page, selectors_fill_email, 10000);
    if (element_fill_email) {
        await element_fill_email.type(CONFIG.EMAIL, { delay: 50 });
        console.log("fill_email complété");
    } else { throw new Error("fill_email: élément non trouvé"); }
    await sleep(500);

    console.log("Soumission du formulaire");
    const selectors_submit_form = ["button:has-text('Continue')", "text='Continue'", "button.lv-btn-primary"];
    const element_submit_form = await findElement(page, selectors_submit_form, 10000);
    if (element_submit_form) {
        await element_submit_form.click();
        console.log("submit_form cliqué");
    } else { throw new Error("submit_form: élément non trouvé"); }
    await sleep(2000);

    console.log("Saisie du mot de passe");
    const selectors_fill_password = ["input[type='password']", "input[placeholder='Enter password']"];
    const element_fill_password = await findElement(page, selectors_fill_password, 10000);
    if (element_fill_password) {
        await element_fill_password.type(CONFIG.PASSWORD, { delay: 50 });
        console.log("fill_password complété");
    } else { throw new Error("fill_password: élément non trouvé"); }
    await sleep(500);

    console.log("Soumission du formulaire2");
    const selectors_submit_form2 = ["button:has-text('Sign in')", "text='Sign in'", "button.lv-btn-primary"];
    const element_submit_form2 = await findElement(page, selectors_submit_form2, 10000);
    if (element_submit_form2) {
        await element_submit_form2.click();
        console.log("submit_form2 cliqué");
    } else { throw new Error("submit_form2: élément non trouvé"); }
    await sleep(500);


    // Vérification post-auth
    console.log("⏳ Attente redirection...");
    await sleep(5000);

    // Détection Cloudflare Turnstile/Challenge
    const hasTurnstile = await page.evaluate(() => {
        // Vérifier iframe Turnstile
        const turnstileFrame = document.querySelector("iframe[src*='challenges.cloudflare.com']");
        const turnstileWidget = document.querySelector("[class*='turnstile']");
        const cfChallenge = document.querySelector("#challenge-running, #challenge-form, .cf-challenge");
        return !!(turnstileFrame || turnstileWidget || cfChallenge);
    });

    if (hasTurnstile) {
        console.log("⚠️ Cloudflare Turnstile détecté! Attente résolution...");
        // Attendre que le Turnstile soit résolu (max 30s)
        for (let i = 0; i < 6; i++) {
            await sleep(5000);
            const stillHasTurnstile = await page.evaluate(() => {
                const turnstileFrame = document.querySelector("iframe[src*='challenges.cloudflare.com']");
                const turnstileWidget = document.querySelector("[class*='turnstile']");
                const cfChallenge = document.querySelector("#challenge-running, #challenge-form, .cf-challenge");
                return !!(turnstileFrame || turnstileWidget || cfChallenge);
            });
            if (!stillHasTurnstile) {
                console.log("✅ Turnstile résolu");
                break;
            }
            console.log(`⏳ Turnstile toujours présent... (${(i+1)*5}s)`);
        }
    } else {
        await sleep(10000);
    }

    const currentUrl = page.url();
    console.log(`📍 URL finale: ${currentUrl}`);

    // Vérification intelligente du succès de connexion
    const authUrlHost = new URL(CONFIG.AUTH_URL).hostname;
    const currentUrlObj = new URL(currentUrl);
    const isOnSameDomain = currentUrlObj.hostname.includes(authUrlHost.replace("www.", ""));
    const isStillOnLoginPage = currentUrl.includes("/log-in") || currentUrl.includes("/login") || currentUrl.includes("/signin");
    
    // Vérifier les erreurs visibles sur la page
    const pageError = await page.evaluate(() => {
        const errorSelectors = [
            ".error", ".alert-danger", ".error-message", "[role='alert']",
            ".notification-error", ".form-error", ".invalid-feedback",
            "[class*='error']", "[class*='Error']"
        ];
        for (const sel of errorSelectors) {
            const el = document.querySelector(sel);
            if (el && el.textContent.trim() && el.textContent.length < 500) {
                const text = el.textContent.trim();
                // Ignorer les messages qui ne sont pas des erreurs
                if (text.toLowerCase().includes("error") || text.toLowerCase().includes("invalid") ||
                    text.toLowerCase().includes("incorrect") || text.toLowerCase().includes("failed")) {
                    return text;
                }
            }
        }
        // Vérifier si c'est une page Cloudflare
        if (document.title.includes("Cloudflare") || document.title.includes("challenge")) {
            return "PAGE CLOUDFLARE DETECTEE: " + document.title;
        }
        return null;
    });

    // Déterminer si la connexion a réussi
    const loginSuccess = isOnSameDomain && !isStillOnLoginPage && !pageError;
    const urlMatchesExpected = currentUrl.includes(CONFIG.POST_AUTH_URL_PREFIX);
    
    console.log(`🔍 Analyse: domaine=${isOnSameDomain}, encore_login=${isStillOnLoginPage}, erreur=${!!pageError}, url_attendue=${urlMatchesExpected}`);

    if (!loginSuccess && !urlMatchesExpected) {
        console.log("❌ Échec connexion - Diagnostic:");
        if (pageError) {
            console.log(`📋 Erreur détectée: ${pageError}`);
        } else {
            const pageTitle = await page.title();
            console.log(`📋 Titre page: ${pageTitle}`);
        }
        
        // Screenshot pour debug (si configuré)
        if (CONFIG.SCREENSHOT_ON_ERROR) {
            const screenshotPath = `error_${Date.now()}.png`;
            await page.screenshot({ path: screenshotPath, fullPage: true });
            console.log(`📸 Screenshot sauvegardé: ${screenshotPath}`);
        }
        
        return { success: false };
    }

    console.log("🎉 CONNEXION RÉUSSIE!");
    await sleep(3000);

    // Extraction des données
    // Vérifier que la page est toujours ouverte
    if (page.isClosed()) {
        console.log("⚠️ Page fermée, tentative de récupération...");
        const pages = await page.browser().pages();
        if (pages.length > 0) {
            page = pages[pages.length - 1];
        }
    }
    try {
        console.log(`📍 URL actuelle: ${page.url()}`);
    } catch (e) {
        console.log("⚠️ Impossible de lire l'URL");
    }

    let allCookies = [];
    try {
        allCookies = await page.cookies();
    } catch (e) {
        console.log("⚠️ Erreur cookies, tentative via browser...");
        const pages = await page.browser().pages();
        for (const p of pages) {
            try {
                const cookies = await p.cookies();
                allCookies = allCookies.concat(cookies);
            } catch (e2) {}
        }
    }
    console.log(`📋 Total cookies trouvés: ${allCookies.length}`);
    if (allCookies.length > 0) {
        console.log("Noms des cookies: " + allCookies.map(c => c.name).join(", "));
    }
    const filteredCookies = filterCookies(allCookies);
    console.log(`🍪 ${filteredCookies.length} cookies après filtrage`);

    let allLocalStorage = {};
    try {
        allLocalStorage = await page.evaluate(() => {
            const items = {};
            for (let i = 0; i < window.localStorage.length; i++) {
                const key = window.localStorage.key(i);
                items[key] = window.localStorage.getItem(key);
            }
            return items;
        });
    } catch (e) {
        console.log("⚠️ Erreur localStorage: " + e.message);
    }
    const lsKeys = Object.keys(allLocalStorage);
    console.log(`📋 Total localStorage keys: ${lsKeys.length}`);
    if (lsKeys.length > 0) {
        console.log("Clés localStorage: " + lsKeys.join(", "));
    }
    const filteredLocalStorage = filterLocalStorage(allLocalStorage);
    console.log(`💾 ${filteredLocalStorage.length} localStorage keys après filtrage`);

    await updateDatabase(filteredCookies, filteredLocalStorage);

    return { success: true };
}

// =============================================================
// MAIN
// =============================================================

async function main() {
    // Vérification des variables d'environnement
    const required = ["TOOL_EMAIL", "TOOL_PASSWORD", "DB_PASSWORD"];
    if (CONFIG.USE_BROWSERLESS) required.push("BROWSERLESS_TOKEN");
    if (CONFIG.PROXY_PASS === undefined) required.push('PROXY_PASS');
    

    const missing = required.filter(v => !process.env[v]);
    if (missing.length > 0) {
        console.error(`❌ Variables manquantes: ${missing.join(", ")}`);
        process.exit(1);
    }

    let browser = null;
    try {
        console.log("=".repeat(60));
        console.log(`🚀 CAPCUT AUTOMATION`);
        console.log(`Mode: ${CONFIG.USE_BROWSERLESS ? "BROWSERLESS" : "LOCAL"}`);
        console.log("=".repeat(60));

        const connection = CONFIG.USE_BROWSERLESS
            ? await connectBrowserless()
            : await connectLocal();

        browser = connection.browser;
        const result = await runAutomation(browser, connection.page);

        if (result.success) {
            console.log("✅ TERMINÉ AVEC SUCCÈS!");
        }
        return result.success;

    } catch (error) {
        console.error(`❌ Erreur: ${error.message}`);
        console.error(error.stack);
        return false;
    } finally {
        if (browser) await browser.close();
    }
}

main().then(success => process.exit(success ? 0 : 1));