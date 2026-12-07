package cl.duoc.pedidos360.bff.client;

import cl.duoc.pedidos360.bff.exception.DownstreamServiceException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import java.util.function.Supplier;

@Component
public class MqAdminClient {

    private final RestClient restClient;

    public MqAdminClient(
            RestClient.Builder builder,
            DownstreamRequestInterceptor interceptor,
            @Value("${app.clients.mq-admin.base-url:http://3.88.212.70:8086}") String baseUrl) {
        this.restClient = builder
                .baseUrl(baseUrl)
                .requestInterceptor(interceptor)
                .build();
    }

    public Object listQueues() {
        return execute(() -> restClient.get()
                .uri("/api/v1/mq-admin/queues")
                .retrieve()
                .body(Object.class));
    }

    public Object listDeadLetterQueues() {
        return execute(() -> restClient.get()
                .uri("/api/v1/mq-admin/dead-letter-queues")
                .retrieve()
                .body(Object.class));
    }

    public Object listExchanges() {
        return execute(() -> restClient.get()
                .uri("/api/v1/mq-admin/exchanges")
                .retrieve()
                .body(Object.class));
    }

    private <T> T execute(Supplier<T> op) {
        try {
            return op.get();
        } catch (RestClientException ex) {
            throw new DownstreamServiceException("Error comunicando con mq-admin: " + ex.getMessage(), ex);
        }
    }
}
