package dev.motazou.studygamehub;

import java.nio.file.Files;
import java.nio.file.Path;

public final class HubImportTest {
    public static void main(String[] args) throws Exception {
        StudyDeck.Pack pack = StudyPackParser.parse(Files.readString(Path.of("examples/qm-demo.json")));
        var lines = Files.readAllLines(Path.of("examples/math.txt"));
        if (pack.questions.size() != lines.size() || !pack.title.equals("算数の練習"))
            throw new AssertionError("pack");
        for (int i = 0; i < lines.size(); i++) {
            String[] fields = lines.get(i).split("[|]");
            var q = pack.questions.get(i);
            if (!q.prompt.equals(fields[0]) || !q.explanation.equals(fields[2])
                    || !q.choices.stream().anyMatch(c -> c.id.equals(q.answer) && c.text.equals(fields[1]))
                    || !pack.credits.get(q.sources.get(0)).contains("Quiz Maker サンプル"))
                throw new AssertionError(q.id);
        }
        System.out.println("HUB accepted " + lines.size() + " questions");
    }
}
