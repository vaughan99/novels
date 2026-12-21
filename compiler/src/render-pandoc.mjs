import { spawnSync } from 'node:child_process';
import { buildCommit, buildTimestamp } from './version.mjs';
import { dirname, resolve, relative } from 'node:path';

const projectRoot = dirname(process.env.npm_package_json);

export function renderManuscriptHtml(buildDir, mdFile) {
    console.log('Rendering Manuscript HTML');

    const result = spawnSync(
        "pandoc",
        [
            "manuscript.md",
            "--defaults=./pandoc/html5-defaults.yaml",
            `--metadata=build-timestamp:${buildTimestamp}`,
            `--metadata=build-commit:${buildCommit}`,
            "--output=manuscript.html",
        ],
        {
            stdio: "inherit",
            shell: false,
            cwd: buildDir
        },
    );

    if (result.error) {
        throw result.error;
    }

    if (result.status !== 0) {
        process.exit(result.status ?? 1);
    }
}

export function renderManuscriptEpub(buildDir, mdFile) {
    console.log('Rendering Manuscript EPUB');

     const result = spawnSync(
        "pandoc",
        [
            "manuscript.md",
            "--defaults=./pandoc/epub-defaults.yaml",
            `--metadata=build-timestamp:"${buildTimestamp}"`,
            `--metadata=build-commit:${buildCommit}`,
            "--output=manuscript.epub",
        ],
        {
            stdio: "inherit",
            shell: false,
            cwd: buildDir
        },
    );

    if (result.error) {
        throw result.error;
    }

    if (result.status !== 0) {
        process.exit(result.status ?? 1);
    }
}

export function renderManuscriptDocX(buildDir, mdFile) {
    console.log('Rendering Manuscript DocX');

     const result = spawnSync(
        "pandoc",
        [
            "manuscript.md",
            // Override the date with commit info
            "--defaults=./pandoc/docx-defaults.yaml",
            `--metadata=date:${buildTimestamp} · commit ${buildCommit}`,
            `--lua-filter=${resolve(projectRoot,'compiler/src/lua/horizontal-rule.lua')}`,
            "--output=manuscript.docx"
        ],
        {
            stdio: "inherit",
            shell: false,
            cwd: buildDir
        },
    );

    if (result.error) {
        throw result.error;
    }

    if (result.status !== 0) {
        process.exit(result.status ?? 1);
    }
}

export function renderManuscriptPdf(buildDir, mdFile) {
    console.log('Rendering Manuscript PDF');
    const inputFile = mdFile ? relative(buildDir, mdFile) : "manuscript.md";

    const result = spawnSync(
        "pandoc",
        [
            inputFile,
            "--defaults=./pandoc/pdf.yaml",
            `--metadata=build-timestamp:${buildTimestamp}`,
            `--metadata=build-commit:${buildCommit}`,
            "--output=manuscript.pdf",
            "--verbose"
        ],
        {
            // Ignore stdout (keeps manuscript text out of logs); capture stderr (where Pandoc/LaTeX errors go)
            stdio: ["ignore", "ignore", "pipe"],
            encoding: "utf-8",
            shell: false,
            cwd: buildDir
        }
    );

    if (result.error) {
        console.error("Failed to launch pandoc:", result.error);
        throw result.error;
    }

    if (result.status !== 0) {
        const stderr = result.stderr || "";
        // Filter for LaTeX '!' error lines, missing font/package messages, and Pandoc errors
        const errorLines = stderr
            .split("\n")
            .filter(line =>
                line.startsWith("!") ||
                /Error|not found|Cannot find|Undefined control sequence/i.test(line)
            );

        console.error(`Pandoc PDF build failed (exit code ${result.status}):`);
        console.error(
            errorLines.length > 0
                ? errorLines.join("\n")
                : stderr.slice(-1500) // Fallback: last 1500 chars of stderr if no '!' matched
        );

        throw new Error(`Pandoc exited with status ${result.status}`);
    }
}

export function renderAfterwordHtml(buildDir, mdFile) {
    console.log('Rendering Afterword HTML');

    const result = spawnSync(
        "pandoc",
        [
            "afterword.md",
            "--defaults=./pandoc/html5-defaults.yaml",
            `--metadata=build-timestamp:${buildTimestamp}`,
            `--metadata=build-commit:${buildCommit}`,
            "--output=afterword.html",
        ],
        {
            stdio: "inherit",
            shell: false,
            cwd: buildDir
        },
    );

    if (result.error) {
        throw result.error;
    }

    if (result.status !== 0) {
        process.exit(result.status ?? 1);
    }
}
