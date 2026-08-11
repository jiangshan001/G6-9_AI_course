# License Notes

This is an engineering note, not legal advice. Before redistributing the course application, confirm obligations for every dependency, model weight, and dataset with the institution or a qualified reviewer.

| Reference | License observed at reviewed commit | What we learn | Code copying? | Important concern |
| --- | --- | --- | --- | --- |
| FiftyOne | Apache-2.0 | Dataset/sample inspection and evaluation concepts | Do not copy; independently implement the small V1 workflow | Apache-2.0 is permissive, but FiftyOne would add major runtime complexity and MongoDB-oriented architecture |
| Aim | Apache-2.0 | Run metadata and comparison ideas | Do not copy; independently implement local experiment files | Aim is far larger than an educational two-run comparison |
| TensorBoard | Apache-2.0 | Scalar chart interactions and metric grouping | Do not copy; use independently written Recharts views | TensorBoard/TensorFlow are unnecessary runtime dependencies |
| Ultralytics | AGPL-3.0 | Current detector API and output-file conventions | **Do not copy source.** Use the package only after license review | AGPL obligations may apply to distribution or network use. Public course distribution needs a license-compatible plan or an Ultralytics enterprise license; this V1 contains no copied source |
| Label Studio | Apache-2.0 | External annotation/import/export workflow | Do not copy; link to external tooling | Its full server stack is unnecessary for V1 |

## Dataset licensing

The official Trash-ICRA19 landing page identifies the University of Minnesota repository/DOI but does not show a licence text in the public metadata reviewed on 2026-08-11. The dataset archive's README and any licence/terms supplied with the official download must be read before classroom redistribution. Marine AI Lab does not bundle the data.
