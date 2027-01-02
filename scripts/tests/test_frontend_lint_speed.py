import json
import os
import stat
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FRONTEND = ROOT / "frontend-modern"
RUN_LINT = FRONTEND / "scripts" / "run-lint.mjs"
HEADER_AUDIT = FRONTEND / "scripts" / "header-audit.mjs"
EXTERNAL_DOMAIN_AUDIT = FRONTEND / "scripts" / "external-domain-audit.mjs"

EXPECTED_LINT_CHECKS = [
    "lint:eslint",
    "lint:theme",
    "lint:copy",
    "lint:canonical-platforms",
    "lint:form-labels",
    "lint:table-rows",
    "lint:external-domains",
    "lint:planning-docs",
    "lint:feature-releases",
    "lint:shipped-docs-links",
    "lint:test-source-reads",
]


class FrontendLintSpeedTests(unittest.TestCase):
    def test_package_json_wires_parallel_lint_runner_and_keeps_all_subscripts(self):
        pkg = json.loads((FRONTEND / "package.json").read_text(encoding="utf-8"))
        scripts = pkg.get("scripts", {})
        self.assertEqual(scripts.get("lint"), "node scripts/run-lint.mjs")
        for check in EXPECTED_LINT_CHECKS:
            self.assertIn(check, scripts)
            self.assertTrue(scripts[check].strip())

    def test_run_lint_executes_all_checks_and_reports_failures(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            scripts_dir = root / "scripts"
            bin_dir = root / "bin"
            scripts_dir.mkdir()
            bin_dir.mkdir()

            # Stub npm for lint:eslint.
            npm_stub = bin_dir / "npm"
            npm_stub.write_text(
                "#!/bin/sh\necho \"stub-npm:$*\"\nexit \"${STUB_NPM_EXIT:-0}\"\n",
                encoding="utf-8",
            )
            npm_stub.chmod(npm_stub.stat().st_mode | stat.S_IXUSR)

            pkg_scripts = {"lint:eslint": 'eslint "src/**/*.{ts,tsx}"'}
            for check in EXPECTED_LINT_CHECKS[1:]:
                slug = check.replace("lint:", "")
                script_rel = f"scripts/{slug}.mjs"
                (root / script_rel).write_text(
                    f"console.log('ran:{check}');\n"
                    f"if (process.env.FAIL_CHECK === '{check}') {{\n"
                    f"  console.error('boom:{check}');\n"
                    f"  process.exit(2);\n"
                    f"}}\n",
                    encoding="utf-8",
                )
                pkg_scripts[check] = f"node {script_rel}"

            (root / "package.json").write_text(
                json.dumps({"name": "fixture", "scripts": pkg_scripts}),
                encoding="utf-8",
            )

            env = dict(os.environ, PATH=f"{bin_dir}:{os.environ.get('PATH', '')}")
            ok = subprocess.run(
                ["node", str(RUN_LINT)],
                cwd=root,
                env=env,
                capture_output=True,
                text=True,
                check=False,
                timeout=30,
            )
            self.assertEqual(ok.returncode, 0, ok.stderr)
            self.assertIn("stub-npm:run lint:eslint", ok.stdout)
            for check in EXPECTED_LINT_CHECKS[1:]:
                self.assertIn(f"ran:{check}", ok.stdout)

            # Failing one audit check fails the aggregate run and still outputs the others.
            fail_env = dict(env, FAIL_CHECK="lint:external-domains")
            bad = subprocess.run(
                ["node", str(RUN_LINT)],
                cwd=root,
                env=fail_env,
                capture_output=True,
                text=True,
                check=False,
                timeout=30,
            )
            self.assertNotEqual(bad.returncode, 0)
            self.assertIn("boom:lint:external-domains", bad.stderr)
            self.assertIn("Lint check failed: lint:external-domains (exit 2)", bad.stderr)
            self.assertIn("ran:lint:test-source-reads", bad.stdout)

    def test_run_lint_flushes_large_piped_output_before_exit(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            scripts_dir = root / "scripts"
            bin_dir = root / "bin"
            scripts_dir.mkdir()
            bin_dir.mkdir()

            npm_stub = bin_dir / "npm"
            npm_stub.write_text("#!/bin/sh\nexit 0\n", encoding="utf-8")
            npm_stub.chmod(npm_stub.stat().st_mode | stat.S_IXUSR)

            pkg_scripts = {"lint:eslint": 'eslint "src/**/*.{ts,tsx}"'}
            for check in EXPECTED_LINT_CHECKS[1:]:
                slug = check.replace("lint:", "")
                script_rel = f"scripts/{slug}.mjs"
                if check == "lint:theme":
                    body = (
                        "process.stdout.write('A'.repeat(100000) + '\\n');\n"
                        "process.stderr.write('B'.repeat(100000) + '\\n');\n"
                    )
                elif check == "lint:test-source-reads":
                    body = (
                        "console.log('tail-stdout-marker');\n"
                        "console.error('tail-stderr-marker');\n"
                        "process.exitCode = 2;\n"
                    )
                else:
                    body = "console.log('ok');\n"
                (root / script_rel).write_text(body, encoding="utf-8")
                pkg_scripts[check] = f"node {script_rel}"

            (root / "package.json").write_text(
                json.dumps({"name": "fixture", "scripts": pkg_scripts}),
                encoding="utf-8",
            )

            env = dict(os.environ, PATH=f"{bin_dir}:{os.environ.get('PATH', '')}")
            res = subprocess.run(
                ["node", str(RUN_LINT)],
                cwd=root,
                env=env,
                capture_output=True,
                text=True,
                check=False,
                timeout=30,
            )
            self.assertNotEqual(res.returncode, 0)
            self.assertIn("tail-stdout-marker", res.stdout)
            self.assertIn("tail-stderr-marker", res.stderr)
            self.assertIn("Lint check failed: lint:test-source-reads (exit 2)", res.stderr)

    def test_external_domain_audit_catches_fabricated_pulse_domains_and_allows_owned(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp)
            fe = repo / "frontend-modern"
            (repo / "docs").mkdir(parents=True)
            fe.mkdir(parents=True)
            (repo / "docs" / "clean.md").write_text(
                "Use https://pulserelay.pro, https://1mk.app, or Pulse.app on macOS.\n",
                encoding="utf-8",
            )
            clean = subprocess.run(
                ["node", str(EXTERNAL_DOMAIN_AUDIT)],
                cwd=fe,
                capture_output=True,
                text=True,
                check=False,
                timeout=15,
            )
            self.assertEqual(clean.returncode, 0, clean.stderr)

            (repo / "docs" / "bad.md").write_text(
                "Unrelated line.\nContact security@PulseApp.io for help.\n",
                encoding="utf-8",
            )
            bad = subprocess.run(
                ["node", str(EXTERNAL_DOMAIN_AUDIT)],
                cwd=fe,
                capture_output=True,
                text=True,
                check=False,
                timeout=15,
            )
            self.assertNotEqual(bad.returncode, 0)
            self.assertIn("docs/bad.md:2: pulseapp.io", bad.stderr)

    def test_header_audit_passes_on_repository(self):
        result = subprocess.run(
            ["node", str(HEADER_AUDIT)],
            cwd=FRONTEND,
            capture_output=True,
            text=True,
            check=False,
            timeout=15,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("Header audit passed.", result.stdout)


if __name__ == "__main__":
    unittest.main()
