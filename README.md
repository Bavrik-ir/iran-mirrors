<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/bavrik-wordmark-en-alpha.png">
  <img src=".github/assets/bavrik-wordmark-dark.png" alt="BAVRIK" width="220">
</picture>

<a href="https://app.bavrik.ir/projects/new"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/deploy-on-bavrik-light.svg"><img src=".github/assets/deploy-on-bavrik.svg" alt="Deploy on Bavrik" height="32"></picture></a>

# Iran Package Mirrors

Public package mirrors for developers in Iran. GitHub Actions checks these endpoints daily. Latency is the time to HTTP response headers from the runner. Results depend on where you connect from and cover the listed probe only.

Bavrik configures fast package mirrors automatically on every build.

## Mirror status

<!-- MIRRORS:START -->

Checked 2026-12-14 UTC from GitHub Actions.

| Category | Mirror | Status | Latency (ms) |
| --- | --- | --- | ---: |
| npm | Runflare <https://mirror-npm.runflare.com> | Reachable | 1251 |
| PyPI | Runflare <https://mirror-pypi.runflare.com/simple> | Reachable | 1370 |
| Alpine APK | ArvanCloud <https://mirror.arvancloud.ir/alpine> | Reachable | 1504 |
| Ubuntu/Debian APT | MobinHost Ubuntu <https://mirror.mobinhost.com/ubuntu> | Request failed | — |
| Ubuntu/Debian APT | Sindad Debian <https://ir.debian.sindad.cloud/debian> | Reachable | 1112 |
| Go Proxy | Runflare <https://mirror-go.runflare.com> | Reachable | 3245 |
| Cargo (Rust) | DevNeeds <https://cargo.devneeds.ir> | Unhealthy (HTTP 429) | 1709 |
| Composer (PHP) | Runflare <https://mirror-composer.runflare.com> | Reachable | 1642 |
| Docker Hub Mirrors | ArvanCloud <https://docker.arvancloud.ir> | Reachable | 2012 |

<!-- MIRRORS:END -->

## Configuration

Choose a mirror you trust and keep package signing and checksum verification enabled.

### npm

```sh
npm install --registry=https://mirror-npm.runflare.com
```

### PyPI

```sh
python -m pip install --index-url https://mirror-pypi.runflare.com/simple idna
```

### Alpine APK

Point APK at the mirror for your installed Alpine release. This command checks the current Alpine version and uses its main and community repositories for a single install.

```sh
release="v$(cut -d. -f1,2 /etc/alpine-release)"
apk --repositories-file /dev/null \
  --repository "https://mirror.arvancloud.ir/alpine/$release/main" \
  --repository "https://mirror.arvancloud.ir/alpine/$release/community" add curl
```

### Ubuntu/Debian APT

In your existing APT source, replace the main archive's `URIs:` value with the appropriate mirror below. Keep the release, components, signing key, and security update source as configured. For older `.list` sources, replace the URL in the main archive's `deb` line.

```text
# Ubuntu
URIs: https://mirror.mobinhost.com/ubuntu
# Debian
URIs: https://ir.debian.sindad.cloud/debian
```

```sh
sudo apt-get update
```

### Go Proxy

```sh
GOPROXY=https://mirror-go.runflare.com go mod download
```

### Cargo (Rust)

Add to `.cargo/config.toml` in your project.

```toml
[source.crates-io]
replace-with = "devneeds"

[source.devneeds]
registry = "sparse+https://cargo.devneeds.ir/"
```

### Composer (PHP)

From your project root, set the Packagist URL and install.

```sh
composer config repositories.packagist.org composer https://mirror-composer.runflare.com
composer install
```

### Docker Hub Mirrors

Merge this into `/etc/docker/daemon.json` and restart Docker.

```json
{
  "registry-mirrors": ["https://docker.arvancloud.ir"]
}
```

```sh
sudo systemctl restart docker
```

## Run the checks locally

Use Node.js 24. Run `node --test` for schema and renderer tests and `node scripts/check-mirrors.mjs` to update the table from your network.

Mirror URLs were cross-checked against the [Iranian mirrors guide](https://blog.mhkarami97.ir/posts/iranian_mirrors_guide/).

## راهنمای فارسی

<div dir="rtl">

اینجا آدرس آینه‌های بسته‌ها رو گذاشتیم تا اگه دانلود از مخزن اصلی کند بود، یه گزینهٔ دیگه هم داشته باشید. گیت‌هاب هر روز آدرس‌های جدول رو چک می‌کنه. زمان پاسخ از همون جایی اندازه‌گیری می‌شه که تست اجرا شده، پس ممکنه روی اینترنت شما فرق کنه.

برای راه‌اندازی، نمونهٔ مربوط به ابزار خودتون رو از بالا بردارید. اگه روی باوریک بیلد می‌گیرید، باوریک خودش توی هر بیلد آینه‌های سریع رو تنظیم می‌کنه.

</div>
