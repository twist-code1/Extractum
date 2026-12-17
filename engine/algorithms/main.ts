import { tokenizeSentences } from "./textrank/tokenizeSentences";
import { buildMatrix } from "./textrank/buildMatrix";
import { rankSentencesIdx } from "./textrank/rankSentences";
import { deduplicate } from "./deduplicate/main";

export function pipeline(text: string){
    const { sentences, tokenSets } = tokenizeSentences(text);
    const matrix = buildMatrix(tokenSets);
    const rankedIndices = rankSentencesIdx(matrix);
    const deduplicatedRankedIdxs = deduplicate(matrix, rankedIndices)
    const clearSentences = deduplicatedRankedIdxs.map(idx => sentences[idx])
    return clearSentences
}

// console.log(pipeline(`Distributed systems split computational load across multiple independent nodes connected by a network. To prevent data loss, distributed systems replicate information across multiple physical machines in different data centers. Splitting computational load across multiple independent nodes connected by a network is how distributed systems scale efficiently. Replication ensures that if a primary node fails, a backup copy automatically handles incoming traffic. In order to prevent data loss, information is replicated across multiple physical machines in different data centers. The CAP theorem states that a distributed store cannot guarantee both consistency and availability during a network partition. According to the CAP theorem, during a network partition a distributed store cannot simultaneously guarantee consistency and availability. Engineers often use sharding to divide a large database table into smaller independent fragments. Sharding helps engineers divide a large database table into smaller, independent fragments for better performance. When a single server runs out of space, horizontal partitioning keeps the cluster running smoothly.`))