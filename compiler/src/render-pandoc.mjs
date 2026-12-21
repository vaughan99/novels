import { spawnSync } from 'node:child_process';
import { buildCommit, buildTimestamp } from './version.mjs';
import { dirname, resolve } from 'node:path';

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
    try {
        const result = spawnSync(
            "pandoc",
            [
                "manuscript.md",
                "--defaults=./pandoc/pdf.yaml",
                `--metadata=build-timestamp:${buildTimestamp}`,
                `--metadata=build-commit:${buildCommit}`,
                "--output=manuscript.pdf",
                "--verbose"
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
    } catch (err) {
        console.error('Unable to generate PDF. Latex may not be installed.');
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
