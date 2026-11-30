# Referensi eksternal

Daftar ini dikumpulkan penulis dari pengetahuan sendiri dan tidak diambil dari materi kelas. Alamat web diperiksa dapat dibuka pada 2026-11-30. Tautan DOI ACM dan IEEE menolak akses otomatis, sehingga hanya identitas terbitannya yang dicatat.

## Approval dan keamanan

- Clark, D. D. dan Wilson, D. R. (1987). A Comparison of Commercial and Military Computer Security Policies. IEEE Symposium on Security and Privacy.
- NIST SP 800-53 Rev. 5, kontrol AC-5 Separation of Duties. https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final
- Saltzer, J. H. dan Schroeder, M. D. (1975). The Protection of Information in Computer Systems. Proceedings of the IEEE 63(9).
- OWASP, SQL Injection Prevention Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html
- OWASP, Logging Cheat Sheet. https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html
- libpg_query, parser PostgreSQL sebagai pustaka. https://github.com/pganalyze/libpg_query

## Database

- Härder, T. dan Reuter, A. (1983). Principles of Transaction-Oriented Database Recovery. ACM Computing Surveys 15(4). doi:10.1145/289.291
- Kleppmann, M. (2017). Designing Data-Intensive Applications. O'Reilly Media.
- Fowler, M. dan Sadalage, P. Evolutionary Database Design. https://martinfowler.com/articles/evodb.html
- PostgreSQL Documentation: Constraints. https://www.postgresql.org/docs/current/ddl-constraints.html
- PostgreSQL Documentation: Partial Indexes. https://www.postgresql.org/docs/current/indexes-partial.html
- PostgreSQL Documentation: Triggers. https://www.postgresql.org/docs/current/triggers.html
- PostgreSQL Documentation: Transactions. https://www.postgresql.org/docs/current/tutorial-transactions.html
- HikariCP, About Pool Sizing. https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing
- pgxpool, Go package documentation. https://pkg.go.dev/github.com/jackc/pgx/v5/pgxpool

## Asinkron dan konkurensi

- PostgreSQL Documentation: SELECT, locking clause (FOR UPDATE, SKIP LOCKED). https://www.postgresql.org/docs/current/sql-select.html
- PostgreSQL Documentation: Explicit Locking, advisory locks. https://www.postgresql.org/docs/current/explicit-locking.html
- Gray, C. dan Cheriton, D. (1989). Leases: An Efficient Fault-Tolerant Mechanism for Distributed File Cache Consistency. SOSP. doi:10.1145/74850.74870
- Kleppmann, M. (2016). How to do distributed locking. https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html
- Helland, P. (2012). Idempotence Is Not a Medical Condition. ACM Queue 10(4). doi:10.1145/2181796.2187821
- Hohpe, G. dan Woolf, B. Idempotent Receiver, Enterprise Integration Patterns. https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html
- Brooker, M. (2015). Exponential Backoff And Jitter. AWS Architecture Blog. https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/
- Garcia-Molina, H. dan Salem, K. (1987). Sagas. ACM SIGMOD. doi:10.1145/38713.38742
- Richardson, C. Transactional outbox. https://microservices.io/patterns/data/transactional-outbox.html
- Winand, M. Use The Index, Luke: Paging Through Results (keyset). https://use-the-index-luke.com/no-offset
- Nygard, M. (2018). Release It! Second Edition. Pragmatic Bookshelf.
- Go Blog, Go Concurrency Patterns: Context. https://go.dev/blog/context
- Go Blog, Share Memory By Communicating. https://go.dev/blog/codelab-share
- Go Blog, Pipelines and cancellation. https://go.dev/blog/pipelines
- os/signal.NotifyContext. https://pkg.go.dev/os/signal#NotifyContext

## API dan frontend

- Fielding, R. T. (2000). Architectural Styles and the Design of Network-based Software Architectures, bab 5. https://ics.uci.edu/~fielding/pubs/dissertation/rest_arch_style.htm
- RFC 9110, HTTP Semantics. https://www.rfc-editor.org/rfc/rfc9110
- RFC 6585, Additional HTTP Status Codes (429). https://www.rfc-editor.org/rfc/rfc6585
- RFC 9111, HTTP Caching. https://www.rfc-editor.org/rfc/rfc9111
- RFC 8246, HTTP Immutable Responses. https://www.rfc-editor.org/rfc/rfc8246
- Fowler, M. (2002). Patterns of Enterprise Application Architecture, Optimistic Offline Lock. https://martinfowler.com/eaaCatalog/optimisticOfflineLock.html
- Mesbah, A. dan van Deursen, A. (2007). Migrating Multi-page Web Applications to Single-page AJAX Interfaces. CSMR. doi:10.1109/CSMR.2007.33
- Marcotte, E. (2010). Responsive Web Design. A List Apart. https://alistapart.com/article/responsive-web-design/
- MDN, Responsive design. https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_design
- React Router. https://reactrouter.com/
- TanStack Query, Overview. https://tanstack.com/query/latest/docs/framework/react/overview
- web.dev, Reduce JavaScript payloads with code splitting. https://web.dev/articles/reduce-javascript-payloads-with-code-splitting

## Observability

- Sigelman, B. H. dkk. (2010). Dapper, a Large-Scale Distributed Systems Tracing Infrastructure. Google Technical Report. https://research.google/pubs/dapper-a-large-scale-distributed-systems-tracing-infrastructure/
- W3C, Trace Context. https://www.w3.org/TR/trace-context/
- OpenTelemetry, Context propagation. https://opentelemetry.io/docs/concepts/context-propagation/
- Prometheus, Metric and label naming. https://prometheus.io/docs/practices/naming/
- Prometheus, Metric types. https://prometheus.io/docs/concepts/metric_types/
- The Twelve-Factor App, Logs. https://12factor.net/logs
- Beyer, B. dkk. (2016). Site Reliability Engineering, Monitoring Distributed Systems. https://sre.google/sre-book/monitoring-distributed-systems/
- Grafana, Provisioning. https://grafana.com/docs/grafana/latest/administration/provisioning/

## Pengujian dan pengiriman

- Vocke, I. The Practical Test Pyramid. https://martinfowler.com/articles/practical-test-pyramid.html
- Fowler, M. Test Pyramid. https://martinfowler.com/bliki/TestPyramid.html
- Fowler, M. Test Double. https://martinfowler.com/bliki/TestDouble.html
- Playwright, Introduction. https://playwright.dev/docs/intro
- Grafana k6, Test types. https://grafana.com/docs/k6/latest/testing-guides/test-types/
- GitHub CodeQL documentation. https://codeql.github.com/docs/
- Docker, Multi-stage builds. https://docs.docker.com/build/building/multi-stage/
- Docker, Best practices. https://docs.docker.com/build/building/best-practices/
- Humble, J. dan Farley, D. (2010). Continuous Delivery. Addison-Wesley.
