FROM composer:2

RUN apk add --no-cache postgresql-dev git curl unzip $PHPIZE_DEPS \
    && docker-php-ext-install pdo_pgsql

WORKDIR /var/www/html

COPY backend/composer.json backend/composer.lock ./
RUN composer install --no-interaction --no-dev --prefer-dist --optimize-autoloader --no-scripts

COPY backend ./

RUN rm -f bootstrap/cache/*.php \
    && cp .env.example .env \
    && php artisan key:generate --force \
    && php artisan package:discover --ansi

EXPOSE 8000

CMD sh -c "php artisan optimize:clear && php artisan migrate --force --seed && php artisan serve --host=0.0.0.0 --port=8000"
