# Node library: the contract package @rbe/orgme-contract.
# Make contract: project-setup. help is the default goal. This makefile
# sets the command variables of the contract and defines none of the
# contract targets again. The GitHub makefile is the installed sdlc.mk of
# github-pipeline. It is included before any target.
#
# The package ships as a Git tag. A consumer installs
# github:rbe/orgme-contract#vX.Y.Z. There is no image and no registry publish.
# Node runs in Podman. Podman is the only container engine.

NAME ?= orgme-contract
OWNER ?= rbe
PACKAGE ?= $(OWNER)/$(NAME)

HELP_LEAD ?= Podman is the only container engine, on a laptop and in CI. make contract-check FILE=<path> checks one OpenAPI file against the contract.

# Node and npm run through $(NODE) of node.mk in the r-node skill, with
# NODE_VERSION and NODE_IMAGE of node.mk. It carries PODMAN_NET_ARGS and
# has its own host mode (TOOLS=host).
#
# The jobs after setup unpack the dependencies that setup packed.
NODE_DEPS = if [ ! -d node_modules ]; then \
	  if [ -f build/deps/node_modules.tar ]; then tar -xf build/deps/node_modules.tar; \
	  else $(NODE) npm ci; fi; \
	fi

# The command variables of the contract. A # inside one is written \#.
SETUP_CMD = set -eu; \
	mkdir -p build/deps build/summaries; \
	if [ ! -d node_modules ]; then $(NODE) npm ci; fi; \
	$(NODE) sh -c 'npm audit --audit-level=high || echo "npm audit reported advisories; continuing"'; \
	tar -cf build/deps/node_modules.tar node_modules; \
	printf '\# setup\n\nNode %s. Dependencies packed.\n' "$(NODE_VERSION)" > build/summaries/setup.md
# build type-checks the package. There is no build output.
BUILD_CMD = set -eu; \
	$(NODE_DEPS); \
	mkdir -p build/summaries; \
	$(NODE) npm run build; \
	printf '\# build\n\nType check of the package.\n' > build/summaries/build.md
TEST_CMD = set -eu; \
	$(NODE_DEPS); \
	mkdir -p build/summaries build/test-results build/coverage; \
	$(NODE) npm test -- --coverage --reporter=default --reporter=json --outputFile.json=build/test-results/results.json; \
	printf '\# test\n\nnpm test with coverage.\n' > build/summaries/test.md
FORMAT_CMD = set -eu; $(NODE_DEPS); $(NODE) npm exec -- prettier --check .
FORMAT_FIX_CMD = set -eu; $(NODE_DEPS); $(NODE) npm exec -- prettier --write .
LINT_CMD = set -eu; $(NODE_DEPS); $(NODE) npm exec -- eslint .
# There is no integration entry. make test runs every test.
INTEGRATION_CMD = true
COVERAGE_CMD = set -eu; \
	$(NODE_DEPS); \
	$(NODE) npm test -- --coverage; \
	REPORT=build/coverage/lcov.info $(DIFF_COVER)
TEST_CHANGED_CMD = set -eu; \
	$(NODE_DEPS); \
	changed=$$(grep -E '\.(ts|tsx|mjs|js)$$' build/coverage/changed.txt | while read -r f; do if [ -f "$$f" ]; then printf '%s ' "$$f"; fi; done); \
	if [ -z "$$changed" ]; then printf '%s\n' "test-changed: no changed source file. make test runs the full suite."; \
	else printf 'test-changed: vitest related %s\n' "$$changed"; $(NODE) npm exec -- vitest related --run $$changed; fi

RENDER_DOCS = 1
SDLC_JOBS ?= setup build test docs

include .claude/skills/r-github-pipeline/sdlc.mk
include .claude/skills/r-node/node.mk

# Project targets.

.PHONY: contract-check clean

FILE ?= src/contract.openapi.json

contract-check: ## Check one OpenAPI file against the contract. Set FILE (default src/contract.openapi.json)
	@set -eu; $(NODE_DEPS); $(NODE) node bin/orgme-contract-check.mjs "$(FILE)"

clean: ## Remove build/ and node_modules/
	rm -rf build node_modules
