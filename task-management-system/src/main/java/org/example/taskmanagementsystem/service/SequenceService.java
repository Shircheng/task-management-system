package org.example.taskmanagementsystem.service;

import lombok.RequiredArgsConstructor;
import org.example.taskmanagementsystem.model.Counter;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoOperations;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class SequenceService {
    private final MongoOperations mongoOperations;

    public String generateTaskId() {
        long sequence = getNextSequence("tasks");
        return String.format("TASK-%04d", sequence); // TASK-0001, TASK-0002...
    }

    public long getNextSequence(String collectionName) {
        Counter counter = mongoOperations.findAndModify(
                Query.query(Criteria.where("taskId").is(collectionName)),
                new Update().inc("sequence", 1),
                FindAndModifyOptions.options().returnNew(true).upsert(true),
                Counter.class
        );
        return counter.getSequence();
    }
}
