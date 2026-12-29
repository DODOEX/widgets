# [@dodoex/widgets-v3.20.2](https://github.com/DODOEX/widgets/compare/@dodoex/widgets-v3.20.1...@dodoex/widgets-v3.20.2) (2026-12-29)


### Bug Fixes

* **widgets:** upgrade @dodoex/dodo-contract-request to 1.37.0 ([d221fea](https://github.com/DODOEX/widgets/commit/d221feac0be1d7b51c31352c57520f3868389ecb))

# [@dodoex/widgets-v3.20.1](https://github.com/DODOEX/widgets/compare/@dodoex/widgets-v3.20.0...@dodoex/widgets-v3.20.1) (2026-12-16)


### Bug Fixes

* **pool:** account for AMM V2 fee mint when removing liquidity ([6525fe0](https://github.com/DODOEX/widgets/commit/6525fe06465658d32f3c5841b2832e45f2b97501))
* **pool:** refresh AMM V2 fee mint query after tx and scope its error ([ac6e491](https://github.com/DODOEX/widgets/commit/ac6e491822ad75a0551a6cbb32999f7c0cdd3fa1))

# [@dodoex/widgets-v3.20.0](https://github.com/DODOEX/widgets/compare/@dodoex/widgets-v3.19.0...@dodoex/widgets-v3.20.0) (2026-12-14)


### Bug Fixes

* **pharos:** use PROS symbol for Pharos mainnet basic token ([1693b26](https://github.com/DODOEX/widgets/commit/1693b26da3bc7e338c1714ccc863ffc253f183cc))
* **pool:** fix private pool queries and synchronize operations ([9a39862](https://github.com/DODOEX/widgets/commit/9a398621093dd67a7a8ff5e8ca9b6b032f115c60))
* **pool:** scope AMM V2 curator router to Pharos mainnet ([95175ac](https://github.com/DODOEX/widgets/commit/95175ac23ce87a52d5a62ac2e89a3b45e0dd9d43))
* **pool:** update removal limits and curator router ([35c40bc](https://github.com/DODOEX/widgets/commit/35c40bc1680f2b9337f19030b7ae72710cfd56bd))
* **pool:** use full LP fee rate for GSP creation ([5d1d848](https://github.com/DODOEX/widgets/commit/5d1d8483c43c77e2c7face94975309ebadbc81e7))
* **widgets:** avoid chained provider subscriptions ([507c86a](https://github.com/DODOEX/widgets/commit/507c86a7a57ee441dd2765df92000f6ef12bd6a3))


### Features

* add rise && pharos mainnet ([10c31ea](https://github.com/DODOEX/widgets/commit/10c31ea22d98f4635522526c864a6bec8552e374))
* **api:** read DODOV2Proxy02 from dodo-contract-request ([9c4c89e](https://github.com/DODOEX/widgets/commit/9c4c89eb9bbdb810ce58596955956b28f71cc644))
* **pool:** add hideCreatePoolTypes to hide create pool entries ([300a816](https://github.com/DODOEX/widgets/commit/300a816db13290d58f2a46d969e88934f5e3368c))
* **pool:** add LP fee reward (liquidity mining) banner, badge & claim ([ff782b2](https://github.com/DODOEX/widgets/commit/ff782b21f52bd05f89e677daa6bc41ce56ccde23))
* **pool:** add optional chainId to LP fee reward activity ([fdd48df](https://github.com/DODOEX/widgets/commit/fdd48df95a7fcc456d3972ca021fe5e4942ce408))
* resolve AMM V2 router by pool ([f2e7635](https://github.com/DODOEX/widgets/commit/f2e7635d831bc19656feca6b4f6d293eeb09e184))
* support external walletState injection via useWalletInfo ([36c55e2](https://github.com/DODOEX/widgets/commit/36c55e29267458db81c129e7dbb7828500e185f1))
* **widgets:** support external pool selection ([2c46a0d](https://github.com/DODOEX/widgets/commit/2c46a0d9e59b92a6b18a66e37b3e96d44657f152))

# [@dodoex/widgets-v3.10.0](https://github.com/DODOEX/widgets/compare/@dodoex/widgets-v3.9.0...@dodoex/widgets-v3.10.0) (2025-11-27)


### Features

* add custom token ([4c74f4f](https://github.com/DODOEX/widgets/commit/4c74f4fe1f67413ee4510c03ad3803819769a04c))
* add custom token && optimization performance ([536ae4c](https://github.com/DODOEX/widgets/commit/536ae4cdd69ee08699d80fd27fa739bc35d945c0))

# [@dodoex/widgets-v3.9.0](https://github.com/DODOEX/widgets/compare/@dodoex/widgets-v3.8.0...@dodoex/widgets-v3.9.0) (2025-11-14)


### Features

* add disableConnectedProviderRead props ([faffac6](https://github.com/DODOEX/widgets/commit/faffac6f83f70f2bd02e942c69c6b29d9c7a4ba6))
* add gsp modify entry ([6ee7544](https://github.com/DODOEX/widgets/commit/6ee7544554adc8b8a7caafc2c12afe99e0e72302))
* update version ([5466e25](https://github.com/DODOEX/widgets/commit/5466e2585927e924749845bf91b3642875e1f926))

# [@dodoex/widgets-v3.8.0](https://github.com/DODOEX/widgets/compare/@dodoex/widgets-v3.7.0...@dodoex/widgets-v3.8.0) (2025-11-14)


### Features

* update @dodoex/api dependency to version 3.4.0 ([51e6994](https://github.com/DODOEX/widgets/commit/51e69944460b9e89e52f72668dd1ec80bc99122c))

# [@dodoex/widgets-v3.7.0](https://github.com/DODOEX/widgets/compare/@dodoex/widgets-v3.6.0...@dodoex/widgets-v3.7.0) (2025-11-14)


### Features

* add support for Stable Testnet in dodoex-api and widgets ([e5d316e](https://github.com/DODOEX/widgets/commit/e5d316e97b4856b35ed651553083385c53bc96da))

# [@dodoex/widgets-v3.6.0](https://github.com/DODOEX/widgets/compare/@dodoex/widgets-v3.5.0...@dodoex/widgets-v3.6.0) (2025-11-11)


### Features

* fix api version ([969b4d7](https://github.com/DODOEX/widgets/commit/969b4d7832e4006fe1b2ec935197a9e46901fc9c))

# [@dodoex/widgets-v3.5.0](https://github.com/DODOEX/widgets/compare/@dodoex/widgets-v3.4.0...@dodoex/widgets-v3.5.0) (2025-11-05)


### Features

* dvm add liquidity limit amount logic ([777582d](https://github.com/DODOEX/widgets/commit/777582d6a78f6eabff402f6f51a60f29bda1b651))

# [@dodoex/widgets-v3.4.0](https://github.com/DODOEX/widgets/compare/@dodoex/widgets-v3.3.0...@dodoex/widgets-v3.4.0) (2025-10-24)


### Features

* add pharos atlantic testnet ([22b0b8c](https://github.com/DODOEX/widgets/commit/22b0b8c2095ce402166b4a402209e9afb58ffac1))

# [@dodoex/widgets-v3.3.0](https://github.com/DODOEX/widgets/compare/@dodoex/widgets-v3.2.3...@dodoex/widgets-v3.3.0) (2025-10-13)


### Bug Fixes

* message component render ([ece2126](https://github.com/DODOEX/widgets/commit/ece2126bd84050b9810f51a7920bba8dbc2767b4))
* set the contract status when the failed ([f1daef6](https://github.com/DODOEX/widgets/commit/f1daef62070af77e1c81822e02da65992bfab2bb))
* update pharos rpc ([f8d7018](https://github.com/DODOEX/widgets/commit/f8d701807679c651b33a9f95bc282e5aa1d7963e))


### Features

* add execution dialog extra ([8f4b5c8](https://github.com/DODOEX/widgets/commit/8f4b5c863678d679b8003d61afc59bd7300d4210))
* add execution dialog extra ([fbeac4a](https://github.com/DODOEX/widgets/commit/fbeac4a98f1606d2b584dca0855e195d86546aa5))
* add message prompts for chain errors ([ecb9e34](https://github.com/DODOEX/widgets/commit/ecb9e3471d855a06d07cc08cd5e685f8e3b74c14))
* add showSubmissionSubmittedDialog props ([ac3881f](https://github.com/DODOEX/widgets/commit/ac3881fabe246c00d3fcc43d1d36ea8c591a58a3))
* change slippage limit ([58602dd](https://github.com/DODOEX/widgets/commit/58602dd853fc59bf4c86aef4a76ff7e201aaac47))
* change slippage limit ([feec098](https://github.com/DODOEX/widgets/commit/feec098864d612fd636a1eda33382468b38ec928))
* real-time liquidity query for some chains ([bc35e8a](https://github.com/DODOEX/widgets/commit/bc35e8ae5a26a3fe3ebb0eb4548b69b6f69f2760))
