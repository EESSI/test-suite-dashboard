FROM python:3.7 AS build

WORKDIR /app

COPY . /app
RUN pip install --no-cache-dir -r requirements.txt

FROM build AS deployment

COPY --from=build /app /app

WORKDIR /app

CMD ["python3", "./webserver.py"]