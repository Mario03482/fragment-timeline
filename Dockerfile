FROM python:3.11-slim

WORKDIR /app

# Install datasette
RUN pip install --no-cache-dir datasette==0.65.1

# Copy Datasette configuration first (changes rarely)
COPY datasette/metadata.json /app/datasette/metadata.json
COPY datasette/static/custom.css /app/datasette/static/custom.css
COPY datasette/static/custom.js  /app/datasette/static/custom.js

# Copy database (632 MB — baked into the image, read-only)
COPY data/fragment_numbers_timeline.db /app/data/fragment_numbers_timeline.db

# Render uses PORT env variable (defaults to 10000)
ENV PORT=10000
EXPOSE 10000

CMD datasette serve /app/data/fragment_numbers_timeline.db \
    --host 0.0.0.0 \
    --port $PORT \
    --metadata /app/datasette/metadata.json \
    --static static:/app/datasette/static \
    --setting sql_time_limit_ms 10000 \
    --setting max_returned_rows 2000 \
    --setting default_page_size 100 \
    --cors
