package cl.duoc.pedidos360.bff.controller;

import cl.duoc.pedidos360.bff.client.MqAdminClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/mq-admin")
public class MqAdminController {

    private final MqAdminClient client;

    public MqAdminController(MqAdminClient client) {
        this.client = client;
    }

    @GetMapping("/queues")
    public ResponseEntity<Object> listQueues() {
        return ResponseEntity.ok(client.listQueues());
    }

    @GetMapping("/dead-letter-queues")
    public ResponseEntity<Object> listDeadLetterQueues() {
        return ResponseEntity.ok(client.listDeadLetterQueues());
    }

    @GetMapping("/exchanges")
    public ResponseEntity<Object> listExchanges() {
        return ResponseEntity.ok(client.listExchanges());
    }
}
