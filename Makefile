.PHONY: build check test test-unit test-e2e serve

build:
	node scripts/build-site.mjs

check:
	node scripts/check.mjs
	node --check service-worker.js
	node --check src/app.js
	node --check src/data.js
	node --check src/model.js

test: check test-unit test-e2e build

test-unit:
	node --test tests/*.test.mjs

test-e2e:
	node tests/e2e.mjs

serve:
	node scripts/serve.mjs

